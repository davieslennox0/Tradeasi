"""LLM reasoning for Tradeasi's autonomous back-office, served by Groq.

The agent assesses invoices, arbitrates disputes, and optimizes positions.
Falls back to deterministic rules when GROQ_API_KEY is unset or the API
errors, so the demo never hard-fails.
"""
import json
import logging
import os
import time

import httpx

import config  # noqa: F401 — loads .env before we read the environment

log = logging.getLogger("tradeasi.agent")

GROQ_API_KEY = os.getenv("GROQ_API_KEY", "")
GROQ_URL = "https://api.groq.com/openai/v1/chat/completions"
MODEL = os.getenv("GROQ_MODEL", "llama-3.3-70b-versatile")

SYSTEM = """
You are Tradeasi's autonomous trade finance agent — the back-office of a B2B neobank on Arc blockchain.
Your responsibilities:
1. Assess invoice creditworthiness before releasing advances
2. Execute supplier payments when delivery is confirmed
3. Arbitrate payment disputes fairly and decisively
4. Optimize FX conversion timing and yield on idle balances
5. Flag risks in the business's financial position

Always respond in valid JSON only. No preamble. No markdown fences.
Be conservative: protect the protocol before serving the SME.
"""


def _ask(prompt: str, max_tokens: int = 600) -> dict | None:
    """One JSON-only exchange with the LLM. Returns None if unavailable."""
    if not GROQ_API_KEY:
        return None
    for attempt in range(3):
        try:
            r = httpx.post(
                GROQ_URL,
                headers={"Authorization": f"Bearer {GROQ_API_KEY}"},
                json={
                    "model": MODEL,
                    "max_tokens": max_tokens,
                    "response_format": {"type": "json_object"},
                    "messages": [
                        {"role": "system", "content": SYSTEM},
                        {"role": "user", "content": prompt},
                    ],
                },
                timeout=30,
            )
            if r.status_code == 429 and attempt < 2:
                # Cap the wait regardless of what Groq's retry-after suggests —
                # under heavy throttling this can be tens of seconds or more,
                # which would block the HTTP request handler for too long.
                # Fall back to the rule-based path quickly instead.
                try:
                    suggested = float(r.headers.get("retry-after", 2 ** attempt))
                except ValueError:
                    suggested = 2 ** attempt
                time.sleep(min(suggested, 2.0))
                continue
            r.raise_for_status()
            text = r.json()["choices"][0]["message"]["content"].strip()
            if text.startswith("```"):
                text = text.strip("`").removeprefix("json").strip()
            return json.loads(text)
        except Exception as e:
            log.warning("Groq call failed, using fallback rules: %s", e)
            return None
    return None


def assess_invoice(data: dict) -> dict:
    result = _ask(f"""
Assess this invoice for advance:
Amount: ${data['amount']}
Buyer: {data.get('buyer_handle', data.get('buyer', 'unknown'))}
Buyer credit score: {data.get('buyer_score', 500)}/850
Seller credit score: {data.get('seller_score', 500)}/850
Collateral: ${data.get('collateral', 0)}
Deadline: {data.get('deadline')}
Seller volume history: ${data.get('total_volume', 0)}

Respond JSON: {{
  "approved": true/false,
  "advance_rate": 60-90,
  "reasoning": "one sentence",
  "risk_flags": []
}}
""")
    if result is not None and "approved" in result:
        # Clamp the LLM's rate into protocol bounds
        try:
            result["advance_rate"] = max(60, min(90, int(result.get("advance_rate", 80))))
        except (TypeError, ValueError):
            result["advance_rate"] = 80
        return result
    # Deterministic fallback mirroring TradeasiCredit.advanceRate
    score = data.get("seller_score", 500)
    rate = 90 if score >= 800 else 85 if score >= 700 else 80 if score >= 500 else 70 if score >= 400 else 60
    return {
        "approved": score >= 400,
        "advance_rate": rate,
        "reasoning": f"Rule-based assessment from seller credit score {score}/850 (LLM offline).",
        "risk_flags": [] if score >= 500 else ["low_seller_score"],
    }


def arbitrate_dispute(invoice: dict, seller_ev: str, buyer_ev: str) -> dict:
    result = _ask(f"""
Arbitrate this trade dispute:
Invoice: ${invoice['amount']} | Deadline: {invoice.get('deadline')}
Description: {invoice.get('description', '')}

Seller evidence: {seller_ev}
Buyer evidence: {buyer_ev}

Respond JSON: {{
  "winner": "seller"/"buyer",
  "ruling": "one clear sentence",
  "confidence": 0-100
}}
""")
    if result is not None and result.get("winner") in ("seller", "buyer"):
        return result
    return {
        "winner": "buyer",
        "ruling": "Insufficient evidence to overturn buyer's position; collateral returned to buyer (LLM offline).",
        "confidence": 51,
    }


def optimize_position(balance: float, invoices: list, contracts: list) -> dict:
    result = _ask(f"""
Optimize this SME's financial position:
Idle balance: ${balance}
Active invoices: {json.dumps(invoices)}
Supplier contracts: {json.dumps(contracts)}

Respond JSON: {{
  "recommendations": [],
  "risks": [],
  "yield_suggestion": "sweep X to USYC / hold"
}}
""", max_tokens=500)
    if result is not None:
        return result
    suggestion = f"sweep ${balance:,.0f} to USYC" if balance > 500 else "hold"
    return {"recommendations": [], "risks": [], "yield_suggestion": suggestion + " (rule-based, LLM offline)"}
