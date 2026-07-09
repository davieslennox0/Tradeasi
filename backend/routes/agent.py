"""Agent action log + scan triggers.

/scan is the manual trigger (Agent tab button — judges won't wait for cron).
/cron is what Vercel Cron hits on a schedule; Vercel auto-sends
`Authorization: Bearer <CRON_SECRET>` for cron-triggered requests when the
CRON_SECRET env var is set, so we verify against that."""
import os

from fastapi import APIRouter, Header, HTTPException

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


@router.get("/cron")
def cron_scan(authorization: str | None = Header(None)):
    secret = os.environ.get("CRON_SECRET")
    if not secret or authorization != f"Bearer {secret}":
        raise HTTPException(401, "Unauthorized")
    return scheduler.scan_cycle()
