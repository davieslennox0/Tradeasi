"""Agent action log + manual scan trigger (judges won't wait 60 seconds)."""
from fastapi import APIRouter

import db
from agent import optimizer, scheduler

router = APIRouter(tags=["agent"])


@router.get("/logs/{address}")
def logs(address: str):
    with db.connect() as conn:
        rows = conn.execute(
            "SELECT * FROM agent_logs WHERE address = ? OR address IS NULL ORDER BY created_at DESC LIMIT 50",
            (address,),
        ).fetchall()
    return db.rows_to_dicts(rows)


@router.get("/insights/{address}")
def insights(address: str):
    return optimizer.insights_for(address)


@router.post("/scan")
def manual_scan():
    return scheduler.scan_cycle()
