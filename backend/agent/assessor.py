"""Invoice credit assessment — runs Claude on submitted invoices and, when
approved, computes the advance split and releases the advance."""
import json
import time

import chain
import config
import db
from agent import brain


def get_credit_score(address: str) -> int:
    with db.connect() as conn:
        row = conn.execute("SELECT score FROM credit_profiles WHERE address = ?", (address,)).fetchone()
    return row["score"] if row else 500


def get_total_volume(address: str) -> float:
    with db.connect() as conn:
        row = conn.execute("SELECT total_volume FROM credit_profiles WHERE address = ?", (address,)).fetchone()
    return row["total_volume"] if row else 0.0


def assess_and_advance(invoice_id: int) -> dict:
    with db.connect() as conn:
        inv = conn.execute("SELECT * FROM invoices WHERE id = ?", (invoice_id,)).fetchone()
    if inv is None:
        raise ValueError(f"Invoice {invoice_id} not found")
    inv = dict(inv)

    assessment = brain.assess_invoice({
        "amount": inv["amount"],
        "buyer": inv["buyer"],
        "buyer_score": get_credit_score(inv["buyer"]),
        "seller_score": get_credit_score(inv["seller"]),
        "collateral": inv["collateral"],
        "deadline": inv["deadline"],
        "total_volume": get_total_volume(inv["seller"]),
    })

    now = time.time()
    if not assessment.get("approved"):
        with db.connect() as conn:
            conn.execute(
                "UPDATE invoices SET status = 'rejected', assessment = ?, updated_at = ? WHERE id = ?",
                (json.dumps(assessment), now, invoice_id),
            )
        db.log_agent("invoice_rejected", f"INV-{invoice_id:03d}: {assessment.get('reasoning', '')}", inv["seller"])
        return assessment

    rate = int(assessment.get("advance_rate", 80))
    fee = inv["amount"] * config.VAULT_FEE_BPS / 10000
    advance = inv["amount"] * rate / 100 - fee
    holdback = inv["amount"] - advance - fee

    tx_hash = chain.release_advance(inv["chain_id"]) if inv["chain_id"] is not None else None

    with db.connect() as conn:
        conn.execute(
            """UPDATE invoices SET status = 'advanced', assessment = ?, advance_rate = ?,
               advance = ?, holdback = ?, fee = ?, tx_hash = ?, updated_at = ? WHERE id = ?""",
            (json.dumps(assessment), rate, advance, holdback, fee, tx_hash, now, invoice_id),
        )
        conn.execute(
            "UPDATE balances SET available = available + ? WHERE address = ?",
            (advance, inv["seller"]),
        )
    db.log_agent(
        "advance_released",
        f"INV-{invoice_id:03d}: score-based {rate}% advance, ${advance:,.2f} released. {assessment.get('reasoning', '')}",
        inv["seller"],
    )
    return assessment
