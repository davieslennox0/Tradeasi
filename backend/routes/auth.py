"""Business registration + login via Circle Programmable Wallets.

When CIRCLE_API_KEY is configured, a developer-controlled wallet is created
through Circle's W3S API; otherwise a demo address is generated so onboarding
never blocks local development."""
import time

import httpx
from fastapi import APIRouter, HTTPException

import config
import db
from models.business import BusinessLogin, BusinessRegister
from routes.helpers import demo_address, get_business, hash_access_code

router = APIRouter(tags=["auth"])

CIRCLE_API = "https://api.circle.com/v1/w3s"


def create_circle_wallet(handle: str) -> tuple[str, str | None]:
    """Returns (address, circle_wallet_id)."""
    if not config.CIRCLE_API_KEY:
        return demo_address(), None
    headers = {"Authorization": f"Bearer {config.CIRCLE_API_KEY}"}
    with httpx.Client(timeout=20) as client:
        r = client.post(
            f"{CIRCLE_API}/developer/wallets",
            headers=headers,
            json={
                "idempotencyKey": f"tradeasi-{handle}-{int(time.time())}",
                "blockchains": ["ARC-TESTNET"],
                "count": 1,
                "walletSetId": config.CIRCLE_APP_ID,
            },
        )
        r.raise_for_status()
        wallet = r.json()["data"]["wallets"][0]
        return wallet["address"], wallet["id"]


@router.post("/register")
def register(body: BusinessRegister):
    handle = body.handle.lstrip("@")
    with db.connect() as conn:
        exists = conn.execute("SELECT 1 FROM businesses WHERE handle = ?", (handle,)).fetchone()
    if exists:
        raise HTTPException(409, f"Handle @{handle} is taken")

    if body.address:
        address, wallet_id = body.address, None
    else:
        try:
            address, wallet_id = create_circle_wallet(handle)
        except Exception as e:
            raise HTTPException(502, f"Circle wallet creation failed: {e}")

    now = time.time()
    access_code_hash = hash_access_code(handle, body.access_code)
    with db.connect() as conn:
        conn.execute(
            """INSERT INTO businesses (address, handle, name, business_type, country, home_currency, circle_wallet_id, access_code_hash, created_at)
               VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)""",
            (address, handle, body.name, body.business_type, body.country, body.home_currency, wallet_id, access_code_hash, now),
        )
        conn.execute(
            "INSERT INTO balances (address, available, escrow) VALUES (?, 0, 0) ON CONFLICT (address) DO NOTHING",
            (address,),
        )
        conn.execute(
            "INSERT INTO credit_profiles (address, score, updated_at) VALUES (?, 500, ?) ON CONFLICT (address) DO NOTHING",
            (address, now),
        )
    db.log_agent("business_registered", f"@{handle} ({body.name}) onboarded with wallet {address[:10]}…", address)
    return {"address": address, "handle": handle, "circle_wallet_id": wallet_id}


@router.post("/login")
def login(body: BusinessLogin):
    handle = body.handle.lstrip("@")
    with db.connect() as conn:
        row = conn.execute(
            "SELECT address, access_code_hash FROM businesses WHERE handle = ?", (handle,)
        ).fetchone()
    if row is None:
        raise HTTPException(404, f"No business registered as @{handle}")
    if row["access_code_hash"] != hash_access_code(handle, body.access_code):
        raise HTTPException(401, "Incorrect username or security code")
    return get_business(row["address"])
