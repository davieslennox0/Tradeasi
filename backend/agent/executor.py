"""Contract payment execution — pays suppliers for confirmed units and
settles delivered invoices, updating credit passports on success."""
import time

import chain
import config
import db


def execute_contract_payment(contract_id: int, units: int) -> dict:
    with db.connect() as conn:
        c = conn.execute("SELECT * FROM contracts WHERE id = ?", (contract_id,)).fetchone()
    if c is None:
        raise ValueError(f"Contract {contract_id} not found")
    c = dict(c)
    if c["status"] != "active":
        raise ValueError(f"Contract {contract_id} is {c['status']}")
    if c["units_this_cycle"] + units > c["max_units_per_cycle"]:
        raise ValueError("Cycle limit exceeded")

    gross = c["price_per_unit"] * units
    fee = gross * config.STREAM_FEE_BPS / 10000
    net = gross - fee

    # Mirror the on-chain transferFrom: it would revert without funds
    with db.connect() as conn:
        bal = conn.execute("SELECT available FROM balances WHERE address = ?", (c["payer"],)).fetchone()
    if bal is None or bal["available"] < gross:
        raise ValueError(f"Payer has insufficient balance for ${gross:,.2f} execution")

    tx_hash = chain.execute_contract(c["chain_id"], units) if c["chain_id"] is not None else None

    now = time.time()
    with db.connect() as conn:
        conn.execute(
            "UPDATE contracts SET units_this_cycle = units_this_cycle + ? WHERE id = ?",
            (units, contract_id),
        )
        conn.execute(
            """INSERT INTO contract_executions (contract_id, units, gross, fee, net, tx_hash, executed_at)
               VALUES (?, ?, ?, ?, ?, ?, ?)""",
            (contract_id, units, gross, fee, net, tx_hash, now),
        )
        conn.execute("UPDATE balances SET available = available - ? WHERE address = ?", (gross, c["payer"]))
        conn.execute(
                "INSERT INTO balances (address, available) VALUES (?, ?) "
                "ON CONFLICT(address) DO UPDATE SET available = balances.available + ?",
                (c["payee"], net, net),
        )
    db.log_agent(
        "contract_executed",
        f"Contract #{contract_id}: {units} units confirmed, ${net:,.2f} sent to {c['payee']}",
        c["payer"],
    )
    return {"contract_id": contract_id, "units": units, "gross": gross, "fee": fee, "net": net, "tx_hash": tx_hash}


def settle_invoice(invoice_id: int) -> dict:
    with db.connect() as conn:
        inv = conn.execute("SELECT * FROM invoices WHERE id = ?", (invoice_id,)).fetchone()
    if inv is None:
        raise ValueError(f"Invoice {invoice_id} not found")
    inv = dict(inv)
    if inv["status"] != "delivered":
        raise ValueError(f"Invoice {invoice_id} is {inv['status']}, expected delivered")

    with db.connect() as conn:
        bal = conn.execute("SELECT available FROM balances WHERE address = ?", (inv["buyer"],)).fetchone()
    if bal is None or bal["available"] < inv["amount"]:
        raise ValueError(f"Buyer has insufficient balance to settle ${inv['amount']:,.2f}")

    tx_hash = chain.settle_invoice(inv["chain_id"]) if inv["chain_id"] is not None else None

    now = time.time()
    with db.connect() as conn:
        conn.execute(
            "UPDATE invoices SET status = 'settled', tx_hash = COALESCE(?, tx_hash), updated_at = ? WHERE id = ?",
            (tx_hash, now, invoice_id),
        )
        # Seller receives holdback + collateral back; buyer pays the full amount
        conn.execute(
            "UPDATE balances SET available = available + ?, escrow = GREATEST(0, escrow - ?) WHERE address = ?",
            (inv["holdback"] + inv["collateral"], inv["holdback"] + inv["collateral"], inv["seller"]),
        )
        conn.execute("UPDATE balances SET available = available - ? WHERE address = ?", (inv["amount"], inv["buyer"]))

    update_credit(inv["seller"], success=True, volume=inv["amount"])
    db.log_agent(
        "invoice_settled",
        f"INV-{invoice_id:03d} settled: ${inv['holdback'] + inv['collateral']:,.2f} returned to seller",
        inv["seller"],
    )
    return {"invoice_id": invoice_id, "tx_hash": tx_hash}


def update_credit(address: str, success: bool, volume: float):
    chain.update_credit(address, success, volume)
    now = time.time()
    with db.connect() as conn:
        row = conn.execute("SELECT * FROM credit_profiles WHERE address = ?", (address,)).fetchone()
        if row is None:
            conn.execute(
                "INSERT INTO credit_profiles (address, score, updated_at) VALUES (?, 500, ?)", (address, now)
            )
            row = {"score": 500, "settled": 0, "defaulted": 0, "total_volume": 0, "blacklisted": 0}
        else:
            row = dict(row)

        if success:
            score = min(850, row["score"] + 10)
            conn.execute(
                """UPDATE credit_profiles SET score = ?, settled = settled + 1,
                   total_volume = total_volume + ?, updated_at = ? WHERE address = ?""",
                (score, volume, now, address),
            )
            event = "settlement"
        else:
            score = max(300, row["score"] - 50)
            blacklisted = 1 if row["defaulted"] + 1 >= 3 else 0
            conn.execute(
                """UPDATE credit_profiles SET score = ?, defaulted = defaulted + 1,
                   blacklisted = ?, updated_at = ? WHERE address = ?""",
                (score, blacklisted, now, address),
            )
            event = "default"
        conn.execute(
            "INSERT INTO credit_events (address, event, score_after, volume, created_at) VALUES (?, ?, ?, ?, ?)",
            (address, event, score, volume, now),
        )
