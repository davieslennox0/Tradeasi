"""FX rates + conversion quotes.

Primary source is Circle StableFX (requires testnet access grant). Until that
access is provisioned, rates come from yfinance when available, else a static
snapshot — noted in the Circle Product Feedback doc as requested."""
import logging
import time

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel

import config
import db

log = logging.getLogger("tradeasi.fx")
router = APIRouter(tags=["fx"])

SUPPORTED = ["AED", "GBP", "EUR", "NGN", "INR", "PHP", "EGP"]

# Static snapshot fallback (units of currency per 1 USD)
STATIC_RATES = {
    "AED": 3.6725,
    "GBP": 0.79,
    "EUR": 0.92,
    "NGN": 1530.0,
    "INR": 86.0,
    "PHP": 57.5,
    "EGP": 49.0,
}

_cache: dict = {"rates": None, "fetched_at": 0}
CACHE_TTL = 300


def _fetch_rates() -> dict:
    try:
        import yfinance as yf
        rates = {}
        for cur in SUPPORTED:
            ticker = yf.Ticker(f"USD{cur}=X")
            price = ticker.fast_info.get("last_price")
            rates[cur] = float(price) if price else STATIC_RATES[cur]
        return rates
    except Exception as e:
        log.info("yfinance unavailable (%s); using static snapshot", e)
        return dict(STATIC_RATES)


def get_rates() -> dict:
    if _cache["rates"] is None or time.time() - _cache["fetched_at"] > CACHE_TTL:
        _cache["rates"] = _fetch_rates()
        _cache["fetched_at"] = time.time()
    return _cache["rates"]


def get_rate(currency: str) -> float | None:
    if currency == "USDC" or currency == "USD":
        return 1.0
    return get_rates().get(currency.upper())


class QuoteRequest(BaseModel):
    amount_usdc: float
    to_currency: str


class ConvertRequest(QuoteRequest):
    address: str


@router.get("/rates")
def rates():
    return {"base": "USDC", "rates": get_rates(), "spread_bps": config.FX_SPREAD_BPS}


@router.post("/quote")
def quote(body: QuoteRequest):
    rate = get_rate(body.to_currency)
    if rate is None:
        raise HTTPException(400, f"Unsupported currency {body.to_currency}")
    fee = body.amount_usdc * config.FX_SPREAD_BPS / 10000
    return {
        "amount_usdc": body.amount_usdc,
        "to_currency": body.to_currency.upper(),
        "rate": rate,
        "fee_usdc": fee,
        "recipient_amount": (body.amount_usdc - fee) * rate,
    }


@router.post("/convert")
def convert(body: ConvertRequest):
    q = quote(body)
    with db.connect() as conn:
        bal = conn.execute("SELECT available FROM balances WHERE address = ?", (body.address,)).fetchone()
        if bal is None or bal["available"] < body.amount_usdc:
            raise HTTPException(400, "Insufficient balance")
        conn.execute(
            """INSERT INTO payments (sender, recipient, amount_usdc, recipient_currency, recipient_amount, fx_rate, fx_fee, reference, created_at)
               VALUES (?, ?, ?, ?, ?, ?, ?, 'FX conversion', ?)""",
            (body.address, body.address, body.amount_usdc, q["to_currency"], q["recipient_amount"],
             q["rate"], q["fee_usdc"], time.time()),
        )
    db.log_agent(
        "fx_converted",
        f"${body.amount_usdc:,.2f} USDC → {q['recipient_amount']:,.2f} {q['to_currency']} @ {q['rate']}",
        body.address,
    )
    return q
