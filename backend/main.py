"""Tradeasi Neobank API — FastAPI entrypoint (port 8004)."""
import logging
from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

import config
import db
from agent import scheduler as agent_scheduler
from routes import account, agent, auth, contracts, credit, disputes, fx, invoices, payments, settings

logging.basicConfig(level=logging.INFO, format="%(asctime)s %(name)s %(levelname)s %(message)s")


@asynccontextmanager
async def lifespan(app: FastAPI):
    db.init_db()
    sched = agent_scheduler.start(app)
    yield
    sched.shutdown(wait=False)


app = FastAPI(title="Tradeasi Neobank API", version="1.0.0", lifespan=lifespan)
app.add_middleware(CORSMiddleware, allow_origins=["*"], allow_methods=["*"], allow_headers=["*"])

for router, prefix in [
    (auth.router, "/auth"),
    (account.router, "/account"),
    (invoices.router, "/invoices"),
    (contracts.router, "/contracts"),
    (payments.router, "/payments"),
    (fx.router, "/fx"),
    (disputes.router, "/disputes"),
    (credit.router, "/credit"),
    (agent.router, "/agent"),
    (settings.router, "/settings"),
]:
    app.include_router(router, prefix=prefix)


@app.get("/")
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
