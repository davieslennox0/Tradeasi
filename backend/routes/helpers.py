"""Shared route helpers."""
import hashlib
import secrets

from fastapi import HTTPException

import config
import db


def hash_access_code(handle: str, access_code: str) -> str:
    """Salted with the handle (unique) + a server-side pepper — no new
    dependency needed for a 6-digit login code, unlike a real password."""
    return hashlib.sha256(f"{handle}:{access_code}:{config.ACCESS_CODE_PEPPER}".encode()).hexdigest()


def resolve_party(handle_or_address: str) -> str:
    """Resolve @handle → wallet address; pass through 0x addresses."""
    if handle_or_address.startswith("0x"):
        return handle_or_address
    handle = handle_or_address.lstrip("@")
    with db.connect() as conn:
        row = conn.execute("SELECT address FROM businesses WHERE handle = ?", (handle,)).fetchone()
    if row is None:
        raise HTTPException(404, f"No business registered as @{handle}")
    return row["address"]


def get_business(address: str) -> dict:
    with db.connect() as conn:
        row = conn.execute("SELECT * FROM businesses WHERE address = ?", (address,)).fetchone()
    if row is None:
        raise HTTPException(404, f"Business {address} not found")
    business = dict(row)
    business.pop("access_code_hash", None)
    return business


def demo_address() -> str:
    """Deterministic-looking demo wallet when Circle wallet creation is unavailable."""
    return "0x" + secrets.token_hex(20)
