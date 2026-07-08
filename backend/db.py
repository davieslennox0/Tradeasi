"""SQLite off-chain state cache. Chain is the source of truth for escrow;
this DB holds business profiles, agent logs, and fast-read mirrors."""
import sqlite3
import time
from contextlib import contextmanager

import config

SCHEMA = """
CREATE TABLE IF NOT EXISTS businesses (
    address TEXT PRIMARY KEY,
    handle TEXT UNIQUE NOT NULL,
    name TEXT NOT NULL,
    business_type TEXT,
    country TEXT DEFAULT 'UAE',
    home_currency TEXT DEFAULT 'AED',
    tier TEXT DEFAULT 'starter',
    circle_wallet_id TEXT,
    auto_sweep INTEGER DEFAULT 1,
    created_at REAL
);

CREATE TABLE IF NOT EXISTS invoices (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    chain_id INTEGER,
    seller TEXT NOT NULL,
    buyer TEXT NOT NULL,
    amount REAL NOT NULL,
    collateral REAL DEFAULT 0,
    advance REAL DEFAULT 0,
    holdback REAL DEFAULT 0,
    fee REAL DEFAULT 0,
    advance_rate INTEGER DEFAULT 80,
    deadline REAL,
    description TEXT,
    status TEXT DEFAULT 'submitted',
    assessment TEXT,
    tx_hash TEXT,
    created_at REAL,
    updated_at REAL
);

CREATE TABLE IF NOT EXISTS contracts (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    chain_id INTEGER,
    payer TEXT NOT NULL,
    payee TEXT NOT NULL,
    price_per_unit REAL NOT NULL,
    max_units_per_cycle INTEGER NOT NULL,
    cycle_seconds INTEGER NOT NULL,
    units_this_cycle INTEGER DEFAULT 0,
    description TEXT,
    status TEXT DEFAULT 'active',
    created_at REAL
);

CREATE TABLE IF NOT EXISTS contract_executions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    contract_id INTEGER NOT NULL,
    units INTEGER NOT NULL,
    gross REAL NOT NULL,
    fee REAL NOT NULL,
    net REAL NOT NULL,
    tx_hash TEXT,
    executed_at REAL
);

CREATE TABLE IF NOT EXISTS payments (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    sender TEXT NOT NULL,
    recipient TEXT NOT NULL,
    amount_usdc REAL NOT NULL,
    recipient_currency TEXT DEFAULT 'USDC',
    recipient_amount REAL,
    fx_rate REAL,
    fx_fee REAL DEFAULT 0,
    reference TEXT,
    tx_hash TEXT,
    created_at REAL
);

CREATE TABLE IF NOT EXISTS disputes (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    invoice_id INTEGER NOT NULL,
    raised_by TEXT NOT NULL,
    seller_evidence TEXT,
    buyer_evidence TEXT,
    ruling TEXT,
    winner TEXT,
    confidence INTEGER,
    status TEXT DEFAULT 'open',
    created_at REAL,
    resolved_at REAL
);

CREATE TABLE IF NOT EXISTS credit_profiles (
    address TEXT PRIMARY KEY,
    score INTEGER DEFAULT 500,
    settled INTEGER DEFAULT 0,
    defaulted INTEGER DEFAULT 0,
    total_volume REAL DEFAULT 0,
    blacklisted INTEGER DEFAULT 0,
    updated_at REAL
);

CREATE TABLE IF NOT EXISTS credit_events (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    address TEXT NOT NULL,
    event TEXT NOT NULL,
    score_after INTEGER,
    volume REAL,
    created_at REAL
);

CREATE TABLE IF NOT EXISTS agent_logs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    address TEXT,
    action TEXT NOT NULL,
    detail TEXT,
    created_at REAL
);

CREATE TABLE IF NOT EXISTS yield_positions (
    address TEXT PRIMARY KEY,
    principal REAL DEFAULT 0,
    accrued REAL DEFAULT 0,
    apy REAL DEFAULT 3.5,
    last_accrual REAL
);

CREATE TABLE IF NOT EXISTS balances (
    address TEXT PRIMARY KEY,
    available REAL DEFAULT 0,
    escrow REAL DEFAULT 0
);
"""


def init_db():
    with connect() as conn:
        conn.executescript(SCHEMA)


@contextmanager
def connect():
    conn = sqlite3.connect(config.DATABASE_PATH)
    conn.row_factory = sqlite3.Row
    try:
        yield conn
        conn.commit()
    finally:
        conn.close()


def rows_to_dicts(rows):
    return [dict(r) for r in rows]


def log_agent(action: str, detail: str, address: str | None = None):
    with connect() as conn:
        conn.execute(
            "INSERT INTO agent_logs (address, action, detail, created_at) VALUES (?, ?, ?, ?)",
            (address, action, detail, time.time()),
        )
