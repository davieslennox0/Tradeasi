"""Dispute evidence + agent ruling."""
import time

from fastapi import APIRouter, HTTPException

import db
from agent import arbitrator
from models.dispute import EvidenceSubmit

router = APIRouter(tags=["disputes"])


@router.post("/{dispute_id}/evidence")
def submit_evidence(dispute_id: int, body: EvidenceSubmit):
    if body.party not in ("seller", "buyer"):
        raise HTTPException(400, "party must be 'seller' or 'buyer'")
    column = f"{body.party}_evidence"
    with db.connect() as conn:
        d = conn.execute("SELECT * FROM disputes WHERE id = ?", (dispute_id,)).fetchone()
        if d is None:
            raise HTTPException(404, "Dispute not found")
        if d["status"] != "open":
            raise HTTPException(400, f"Dispute is {d['status']}")
        conn.execute(f"UPDATE disputes SET {column} = ? WHERE id = ?", (body.evidence, dispute_id))
        d = dict(conn.execute("SELECT * FROM disputes WHERE id = ?", (dispute_id,)).fetchone())

    # Both sides submitted → arbitrate immediately
    if d["seller_evidence"] and d["buyer_evidence"]:
        return {"dispute_id": dispute_id, "status": "arbitrating", "ruling": arbitrator.arbitrate(dispute_id)}
    return {"dispute_id": dispute_id, "status": "awaiting_evidence"}


@router.get("/{dispute_id}/ruling")
def ruling(dispute_id: int):
    with db.connect() as conn:
        d = conn.execute("SELECT * FROM disputes WHERE id = ?", (dispute_id,)).fetchone()
    if d is None:
        raise HTTPException(404, "Dispute not found")
    d = dict(d)
    if d["status"] != "resolved":
        return {"dispute_id": dispute_id, "status": d["status"]}
    return d
