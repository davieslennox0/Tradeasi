"""Account tier + preferences (Settings tab)."""
from fastapi import APIRouter

import db
from models.business import SettingsUpdate, TierUpdate
from routes.helpers import get_business

router = APIRouter(tags=["settings"])


@router.put("/{address}/tier")
def update_tier(address: str, body: TierUpdate):
    get_business(address)
    with db.connect() as conn:
        conn.execute("UPDATE businesses SET tier = ? WHERE address = ?", (body.tier, address))
    return {"address": address, "tier": body.tier}


@router.put("/{address}")
def update_settings(address: str, body: SettingsUpdate):
    get_business(address)
    with db.connect() as conn:
        if body.auto_sweep is not None:
            conn.execute("UPDATE businesses SET auto_sweep = ? WHERE address = ?", (int(body.auto_sweep), address))
        if body.home_currency is not None:
            conn.execute("UPDATE businesses SET home_currency = ? WHERE address = ?", (body.home_currency, address))
    return get_business(address)
