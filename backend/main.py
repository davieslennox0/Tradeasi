"""Tradeasi Neobank API — FastAPI entrypoint, served on Vercel via api/index.py.

Runs on Vercel Fluid Compute: no in-process scheduler (serverless has no
persistent background process). The agent's poll cycle instead runs via
Vercel Cron hitting /api/agent/cron; the "Trigger Manual Scan" button in the
Agent tab still hits /api/agent/scan for on-demand demo runs.
"""
import logging
from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

import config
import db
from routes import account, agent, auth, contracts, credit, disputes, fx, invoices, payments, settings

logging.basicConfig(level=logging.INFO, format="%(asctime)s %(name)s %(levelname)s %(message)s")


@asynccontextmanager
async def lifespan(app: FastAPI):
    db.init_db()
    yield


app = FastAPI(title="Tradeasi Neobank API", version="1.0.0", lifespan=lifespan)
app.add_middleware(CORSMiddleware, allow_origins=["*"], allow_methods=["*"], allow_headers=["*"])

for router, prefix in [
    (auth.router, "/api/auth"),
    (account.router, "/api/account"),
    (invoices.router, "/api/invoices"),
    (contracts.router, "/api/contracts"),
    (payments.router, "/api/payments"),
    (fx.router, "/api/fx"),
    (disputes.router, "/api/disputes"),
    (credit.router, "/api/credit"),
    (agent.router, "/api/agent"),
    (settings.router, "/api/settings"),
]:
    app.include_router(router, prefix=prefix)


@app.get("/api/health")
def health():
    import chain
    return {
        "service": "Tradeasi Neobank API",
        "chain": "Arc testnet",
        "chain_id": config.ARC_CHAIN_ID,
        "on_chain_live": chain.is_live(),
    }


if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=config.PORT)
