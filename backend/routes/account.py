"""Balance, escrow, yield, and recent transactions."""
from fastapi import APIRouter

import config
import db
from agent import optimizer
from routes.helpers import get_business

router = APIRouter(tags=["account"])


@router.get("/{address}")
def account(address: str):
    business = get_business(address)
    optimizer.accrue_yield(address)
    with db.connect() as conn:
        bal = conn.execute("SELECT * FROM balances WHERE address = ?", (address,)).fetchone()
        pos = conn.execute("SELECT * FROM yield_positions WHERE address = ?", (address,)).fetchone()
        escrow = conn.execute(
            """SELECT COALESCE(SUM(holdback + collateral), 0) AS total FROM invoices
               WHERE seller = ? AND status IN ('advanced', 'delivered', 'disputed')""",
            (address,),
        ).fetchone()
        recent_payments = db.rows_to_dicts(conn.execute(
            """SELECT * FROM payments WHERE sender = ? OR recipient = ?
               ORDER BY created_at DESC LIMIT 20""",
            (address, address),
        ).fetchall())

    earning = (pos["principal"] + pos["accrued"]) if pos else 0
    available = bal["available"] if bal else 0
    return {
        **business,
        "available": available,
        "escrow": escrow["total"],
        "earning": earning,
        "apy": pos["apy"] if pos else config.YIELD_APY_PASSTHROUGH,
        "total": available + escrow["total"] + earning,
        "recent_transactions": recent_payments,
    }


@router.get("/{address}/yield")
def yield_position(address: str):
    optimizer.accrue_yield(address)
    with db.connect() as conn:
        pos = conn.execute("SELECT * FROM yield_positions WHERE address = ?", (address,)).fetchone()
    if pos is None:
        return {"address": address, "principal": 0, "accrued": 0, "apy": config.YIELD_APY_PASSTHROUGH}
    return dict(pos)
