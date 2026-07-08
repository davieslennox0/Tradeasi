"""Invoice CRUD + advance flow."""
import time

from fastapi import APIRouter, HTTPException

import chain
import db
from agent import assessor, executor
from models.invoice import InvoiceCreate
from routes.helpers import resolve_party

router = APIRouter(tags=["invoices"])


@router.post("/create")
def create_invoice(body: InvoiceCreate):
    seller = resolve_party(body.seller)
    buyer = resolve_party(body.buyer)
    now = time.time()
    with db.connect() as conn:
        cur = conn.execute(
            """INSERT INTO invoices (chain_id, seller, buyer, amount, collateral, deadline, description, status, created_at, updated_at)
               VALUES (?, ?, ?, ?, ?, ?, ?, 'submitted', ?, ?)""",
            (body.chain_id, seller, buyer, body.amount, body.collateral, body.deadline, body.description, now, now),
        )
        invoice_id = cur.lastrowid
        # Collateral is locked in escrow while the invoice is open
        conn.execute(
            "UPDATE balances SET available = available - ?, escrow = escrow + ? WHERE address = ?",
            (body.collateral, body.collateral, seller),
        )
    db.log_agent("invoice_submitted", f"INV-{invoice_id:03d}: ${body.amount:,.2f} submitted for assessment", seller)
    return {"invoice_id": invoice_id, "status": "submitted"}


@router.post("/{invoice_id}/assess")
def assess(invoice_id: int):
    try:
        return assessor.assess_and_advance(invoice_id)
    except ValueError as e:
        raise HTTPException(400, str(e))


@router.post("/{invoice_id}/advance")
def advance(invoice_id: int):
    # Alias for assess — the agent releases the advance as part of assessment
    return assess(invoice_id)


@router.post("/{invoice_id}/confirm")
def confirm_delivery(invoice_id: int):
    with db.connect() as conn:
        inv = conn.execute("SELECT * FROM invoices WHERE id = ?", (invoice_id,)).fetchone()
    if inv is None:
        raise HTTPException(404, "Invoice not found")
    if inv["status"] != "advanced":
        raise HTTPException(400, f"Invoice is {inv['status']}, expected advanced")
    chain.confirm_delivery(inv["chain_id"]) if inv["chain_id"] is not None else None
    with db.connect() as conn:
        conn.execute("UPDATE invoices SET status = 'delivered', updated_at = ? WHERE id = ?", (time.time(), invoice_id))
    db.log_agent("delivery_confirmed", f"INV-{invoice_id:03d}: buyer confirmed delivery", inv["seller"])
    return {"invoice_id": invoice_id, "status": "delivered"}


@router.post("/{invoice_id}/settle")
def settle(invoice_id: int):
    try:
        return executor.settle_invoice(invoice_id)
    except ValueError as e:
        raise HTTPException(400, str(e))


@router.post("/{invoice_id}/dispute")
def dispute(invoice_id: int, raised_by: str):
    with db.connect() as conn:
        inv = conn.execute("SELECT * FROM invoices WHERE id = ?", (invoice_id,)).fetchone()
    if inv is None:
        raise HTTPException(404, "Invoice not found")
    if inv["status"] not in ("advanced", "delivered"):
        raise HTTPException(400, f"Invoice is {inv['status']}; only advanced/delivered can be disputed")
    now = time.time()
    with db.connect() as conn:
        conn.execute("UPDATE invoices SET status = 'disputed', updated_at = ? WHERE id = ?", (now, invoice_id))
        cur = conn.execute(
            "INSERT INTO disputes (invoice_id, raised_by, created_at) VALUES (?, ?, ?)",
            (invoice_id, resolve_party(raised_by), now),
        )
    db.log_agent("dispute_raised", f"Dispute opened on INV-{invoice_id:03d}", inv["seller"])
    return {"dispute_id": cur.lastrowid, "invoice_id": invoice_id, "status": "disputed"}


@router.get("/{address}")
def list_invoices(address: str):
    with db.connect() as conn:
        rows = conn.execute(
            "SELECT * FROM invoices WHERE seller = ? OR buyer = ? ORDER BY created_at DESC",
            (address, address),
        ).fetchall()
    return db.rows_to_dicts(rows)
