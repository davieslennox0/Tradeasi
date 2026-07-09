"""Send + receive USDC payments, with optional FX conversion on the receive leg."""
import time

from fastapi import APIRouter, HTTPException

import config
import db
from models.contract import PaymentSend
from routes import fx
from routes.helpers import resolve_party

router = APIRouter(tags=["payments"])


@router.post("/send")
def send(body: PaymentSend):
    sender = resolve_party(body.sender)
    recipient = resolve_party(body.recipient)

    with db.connect() as conn:
        bal = conn.execute("SELECT available FROM balances WHERE address = ?", (sender,)).fetchone()
    if bal is None or bal["available"] < body.amount_usdc:
        raise HTTPException(400, "Insufficient balance")

    rate, fx_fee, recipient_amount = 1.0, 0.0, body.amount_usdc
    if body.recipient_currency != "USDC":
        rate = fx.get_rate(body.recipient_currency)
        if rate is None:
            raise HTTPException(400, f"Unsupported currency {body.recipient_currency}")
        fx_fee = body.amount_usdc * config.FX_SPREAD_BPS / 10000
        recipient_amount = (body.amount_usdc - fx_fee) * rate

    now = time.time()
    with db.connect() as conn:
        conn.execute("UPDATE balances SET available = available - ? WHERE address = ?", (body.amount_usdc, sender))
        conn.execute(
            "INSERT INTO balances (address, available) VALUES (?, ?) "
            "ON CONFLICT(address) DO UPDATE SET available = balances.available + ?",
            (recipient, body.amount_usdc - fx_fee, body.amount_usdc - fx_fee),
        )
        cur = conn.execute(
            """INSERT INTO payments (sender, recipient, amount_usdc, recipient_currency, recipient_amount, fx_rate, fx_fee, reference, created_at)
               VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)""",
            (sender, recipient, body.amount_usdc, body.recipient_currency, recipient_amount, rate, fx_fee, body.reference, now),
        )
    return {
        "payment_id": cur.lastrowid,
        "sender": sender,
        "recipient": recipient,
        "amount_usdc": body.amount_usdc,
        "recipient_currency": body.recipient_currency,
        "recipient_amount": recipient_amount,
        "fx_rate": rate,
        "fx_fee": fx_fee,
    }


@router.get("/{address}")
def history(address: str):
    with db.connect() as conn:
        rows = conn.execute(
            "SELECT * FROM payments WHERE sender = ? OR recipient = ? ORDER BY created_at DESC LIMIT 100",
            (address, address),
        ).fetchall()
    return db.rows_to_dicts(rows)
