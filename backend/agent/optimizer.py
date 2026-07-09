"""FX timing + yield optimization. Sweeps idle balances above the threshold
into USYC (3.5% APY passthrough) when the business has auto-sweep enabled,
and produces per-business insights via Claude."""
import time

import config
import db
from agent import brain


def accrue_yield(address: str):
    now = time.time()
    with db.connect() as conn:
        pos = conn.execute("SELECT * FROM yield_positions WHERE address = ?", (address,)).fetchone()
        if pos and pos["principal"] > 0 and pos["last_accrual"]:
            elapsed = now - pos["last_accrual"]
            gained = pos["principal"] * (pos["apy"] / 100) * elapsed / (365 * 24 * 3600)
            conn.execute(
                "UPDATE yield_positions SET accrued = accrued + ?, last_accrual = ? WHERE address = ?",
                (gained, now, address),
            )


def sweep_if_idle(address: str) -> float:
    """Move idle USDC above the threshold into the yield position."""
    accrue_yield(address)
    with db.connect() as conn:
        biz = conn.execute("SELECT auto_sweep FROM businesses WHERE address = ?", (address,)).fetchone()
        bal = conn.execute("SELECT available FROM balances WHERE address = ?", (address,)).fetchone()
    if not biz or not biz["auto_sweep"] or not bal:
        return 0.0
    idle = bal["available"]
    if idle <= config.YIELD_SWEEP_THRESHOLD:
        return 0.0

    sweep_amount = idle - config.YIELD_SWEEP_THRESHOLD
    now = time.time()
    with db.connect() as conn:
        conn.execute("UPDATE balances SET available = available - ? WHERE address = ?", (sweep_amount, address))
        conn.execute(
            """INSERT INTO yield_positions (address, principal, apy, last_accrual)
               VALUES (?, ?, ?, ?)
               ON CONFLICT(address) DO UPDATE SET principal = yield_positions.principal + ?, last_accrual = ?""",
            (address, sweep_amount, config.YIELD_APY_PASSTHROUGH, now, sweep_amount, now),
        )
    db.log_agent(
        "yield_sweep",
        f"Idle ${sweep_amount:,.2f} swept to USYC earning {config.YIELD_APY_PASSTHROUGH}% APY",
        address,
    )
    return sweep_amount


def insights_for(address: str) -> dict:
    with db.connect() as conn:
        bal = conn.execute("SELECT available FROM balances WHERE address = ?", (address,)).fetchone()
        invoices = db.rows_to_dicts(conn.execute(
            "SELECT id, amount, status, deadline FROM invoices WHERE seller = ? AND status NOT IN ('settled','resolved','rejected')",
            (address,),
        ).fetchall())
        contracts = db.rows_to_dicts(conn.execute(
            "SELECT id, price_per_unit, max_units_per_cycle, units_this_cycle, status FROM contracts WHERE payer = ? AND status = 'active'",
            (address,),
        ).fetchall())
    return brain.optimize_position(bal["available"] if bal else 0, invoices, contracts)
