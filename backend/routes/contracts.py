"""Supplier payment contract management."""
import time

from fastapi import APIRouter, HTTPException

import db
from agent import executor
from models.contract import ContractDeploy, ContractExecute
from routes.helpers import resolve_party

router = APIRouter(tags=["contracts"])


@router.post("/deploy")
def deploy(body: ContractDeploy):
    payer = resolve_party(body.payer)
    payee = resolve_party(body.payee)
    with db.connect() as conn:
        cur = conn.execute(
            """INSERT INTO contracts (chain_id, payer, payee, price_per_unit, max_units_per_cycle, cycle_seconds, description, created_at)
               VALUES (?, ?, ?, ?, ?, ?, ?, ?)""",
            (body.chain_id, payer, payee, body.price_per_unit, body.max_units_per_cycle,
             body.cycle_seconds, body.description, time.time()),
        )
        contract_id = cur.lastrowid
    db.log_agent(
        "contract_deployed",
        f"Contract #{contract_id}: {body.max_units_per_cycle} units/cycle @ ${body.price_per_unit} to {body.payee}",
        payer,
    )
    return {"contract_id": contract_id, "status": "active"}


@router.post("/{contract_id}/execute")
def execute(contract_id: int, body: ContractExecute):
    try:
        return executor.execute_contract_payment(contract_id, body.units)
    except ValueError as e:
        raise HTTPException(400, str(e))


@router.put("/{contract_id}/pause")
def pause(contract_id: int):
    with db.connect() as conn:
        c = conn.execute("SELECT status FROM contracts WHERE id = ?", (contract_id,)).fetchone()
        if c is None:
            raise HTTPException(404, "Contract not found")
        new_status = "paused" if c["status"] == "active" else "active"
        conn.execute("UPDATE contracts SET status = ? WHERE id = ?", (new_status, contract_id))
    return {"contract_id": contract_id, "status": new_status}


@router.delete("/{contract_id}")
def terminate(contract_id: int):
    with db.connect() as conn:
        if conn.execute("SELECT 1 FROM contracts WHERE id = ?", (contract_id,)).fetchone() is None:
            raise HTTPException(404, "Contract not found")
        conn.execute("UPDATE contracts SET status = 'terminated' WHERE id = ?", (contract_id,))
    return {"contract_id": contract_id, "status": "terminated"}


@router.get("/{address}")
def list_contracts(address: str):
    with db.connect() as conn:
        rows = conn.execute(
            "SELECT * FROM contracts WHERE payer = ? OR payee = ? ORDER BY created_at DESC",
            (address, address),
        ).fetchall()
        contracts = db.rows_to_dicts(rows)
        for c in contracts:
            execs = conn.execute(
                "SELECT * FROM contract_executions WHERE contract_id = ? ORDER BY executed_at DESC LIMIT 10",
                (c["id"],),
            ).fetchall()
            c["executions"] = db.rows_to_dicts(execs)
    return contracts
