"""Dispute resolution — Claude weighs both parties' evidence and rules."""
import time

import chain
import db
from agent import brain, executor


def arbitrate(dispute_id: int) -> dict:
    with db.connect() as conn:
        d = conn.execute("SELECT * FROM disputes WHERE id = ?", (dispute_id,)).fetchone()
        if d is None:
            raise ValueError(f"Dispute {dispute_id} not found")
        d = dict(d)
        inv = dict(conn.execute("SELECT * FROM invoices WHERE id = ?", (d["invoice_id"],)).fetchone())

    if not d["seller_evidence"] or not d["buyer_evidence"]:
        raise ValueError("Both parties must submit evidence before arbitration")

    ruling = brain.arbitrate_dispute(inv, d["seller_evidence"], d["buyer_evidence"])
    seller_wins = ruling.get("winner") == "seller"

    tx_hash = chain.resolve_dispute(inv["chain_id"], seller_wins) if inv["chain_id"] is not None else None

    now = time.time()
    with db.connect() as conn:
        conn.execute(
            """UPDATE disputes SET ruling = ?, winner = ?, confidence = ?, status = 'resolved',
               resolved_at = ? WHERE id = ?""",
            (ruling.get("ruling"), ruling.get("winner"), ruling.get("confidence"), now, dispute_id),
        )
        conn.execute(
            "UPDATE invoices SET status = 'resolved', updated_at = ? WHERE id = ?", (now, d["invoice_id"])
        )
        if seller_wins:
            conn.execute(
                "UPDATE balances SET available = available + ? WHERE address = ?",
                (inv["collateral"] + inv["holdback"], inv["seller"]),
            )
        else:
            conn.execute(
                "UPDATE balances SET available = available + ? WHERE address = ?",
                (inv["collateral"], inv["buyer"]),
            )

    # A lost dispute counts against the seller's passport
    if not seller_wins:
        executor.update_credit(inv["seller"], success=False, volume=inv["amount"])

    db.log_agent(
        "dispute_resolved",
        f"Dispute #{dispute_id} on INV-{d['invoice_id']:03d}: {ruling.get('winner')} wins "
        f"({ruling.get('confidence')}% confidence). {ruling.get('ruling')}",
        inv["seller"],
    )
    return {**ruling, "tx_hash": tx_hash}
