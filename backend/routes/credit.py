"""Credit passport endpoints."""
from fastapi import APIRouter

import db

router = APIRouter(tags=["credit"])


def advance_rate_for(score: int, blacklisted: bool) -> int:
    if blacklisted:
        return 0
    if score >= 800:
        return 90
    if score >= 700:
        return 85
    if score >= 500:
        return 80
    if score >= 400:
        return 70
    return 60


@router.get("/{address}")
def profile(address: str):
    with db.connect() as conn:
        row = conn.execute("SELECT * FROM credit_profiles WHERE address = ?", (address,)).fetchone()
    if row is None:
        return {"address": address, "score": 500, "settled": 0, "defaulted": 0,
                "total_volume": 0, "blacklisted": False, "advance_rate": 80}
    p = dict(row)
    p["blacklisted"] = bool(p["blacklisted"])
    p["advance_rate"] = advance_rate_for(p["score"], p["blacklisted"])
    return p


@router.get("/{address}/passport")
def passport(address: str):
    """Full passport (premium tier) — score history + every credit event."""
    base = profile(address)
    with db.connect() as conn:
        events = db.rows_to_dicts(conn.execute(
            "SELECT * FROM credit_events WHERE address = ? ORDER BY created_at DESC LIMIT 100",
            (address,),
        ).fetchall())
    return {**base, "history": events}
