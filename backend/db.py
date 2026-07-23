"""Postgres (Neon) state store. Chain is the source of truth for escrow;
this DB holds business profiles, agent logs, and fast-read mirrors.

Runs on Vercel Fluid Compute: the connection pool is opened once at module
scope and reused across invocations on the same warm instance, per Neon's
guidance for shared-runtime serverless platforms.
"""
import os
import re
import time
from contextlib import contextmanager

from psycopg.rows import dict_row
from psycopg_pool import ConnectionPool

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
    access_code_hash TEXT,
    created_at DOUBLE PRECISION
);

ALTER TABLE businesses ADD COLUMN IF NOT EXISTS access_code_hash TEXT;

CREATE TABLE IF NOT EXISTS invoices (
    id SERIAL PRIMARY KEY,
    chain_id INTEGER,
    seller TEXT NOT NULL,
    buyer TEXT NOT NULL,
    amount DOUBLE PRECISION NOT NULL,
    collateral DOUBLE PRECISION DEFAULT 0,
    advance DOUBLE PRECISION DEFAULT 0,
    holdback DOUBLE PRECISION DEFAULT 0,
    fee DOUBLE PRECISION DEFAULT 0,
    advance_rate INTEGER DEFAULT 80,
    deadline DOUBLE PRECISION,
    description TEXT,
    status TEXT DEFAULT 'submitted',
    assessment TEXT,
    tx_hash TEXT,
    created_at DOUBLE PRECISION,
    updated_at DOUBLE PRECISION
);

CREATE TABLE IF NOT EXISTS contracts (
    id SERIAL PRIMARY KEY,
    chain_id INTEGER,
    payer TEXT NOT NULL,
    payee TEXT NOT NULL,
    price_per_unit DOUBLE PRECISION NOT NULL,
    max_units_per_cycle INTEGER NOT NULL,
    cycle_seconds INTEGER NOT NULL,
    units_this_cycle INTEGER DEFAULT 0,
    description TEXT,
    status TEXT DEFAULT 'active',
    created_at DOUBLE PRECISION
);

CREATE TABLE IF NOT EXISTS contract_executions (
    id SERIAL PRIMARY KEY,
    contract_id INTEGER NOT NULL,
    units INTEGER NOT NULL,
    gross DOUBLE PRECISION NOT NULL,
    fee DOUBLE PRECISION NOT NULL,
    net DOUBLE PRECISION NOT NULL,
    tx_hash TEXT,
    executed_at DOUBLE PRECISION
);

CREATE TABLE IF NOT EXISTS payments (
    id SERIAL PRIMARY KEY,
    sender TEXT NOT NULL,
    recipient TEXT NOT NULL,
    amount_usdc DOUBLE PRECISION NOT NULL,
    recipient_currency TEXT DEFAULT 'USDC',
    recipient_amount DOUBLE PRECISION,
    fx_rate DOUBLE PRECISION,
    fx_fee DOUBLE PRECISION DEFAULT 0,
    reference TEXT,
    tx_hash TEXT,
    created_at DOUBLE PRECISION
);

CREATE TABLE IF NOT EXISTS disputes (
    id SERIAL PRIMARY KEY,
    invoice_id INTEGER NOT NULL,
    raised_by TEXT NOT NULL,
    seller_evidence TEXT,
    buyer_evidence TEXT,
    ruling TEXT,
    winner TEXT,
    confidence INTEGER,
    status TEXT DEFAULT 'open',
    created_at DOUBLE PRECISION,
    resolved_at DOUBLE PRECISION
);

CREATE TABLE IF NOT EXISTS credit_profiles (
    address TEXT PRIMARY KEY,
    score INTEGER DEFAULT 500,
    settled INTEGER DEFAULT 0,
    defaulted INTEGER DEFAULT 0,
    total_volume DOUBLE PRECISION DEFAULT 0,
    blacklisted INTEGER DEFAULT 0,
    updated_at DOUBLE PRECISION
);

CREATE TABLE IF NOT EXISTS credit_events (
    id SERIAL PRIMARY KEY,
    address TEXT NOT NULL,
    event TEXT NOT NULL,
    score_after INTEGER,
    volume DOUBLE PRECISION,
    created_at DOUBLE PRECISION
);

CREATE TABLE IF NOT EXISTS agent_logs (
    id SERIAL PRIMARY KEY,
    address TEXT,
    action TEXT NOT NULL,
    detail TEXT,
    created_at DOUBLE PRECISION
);

CREATE TABLE IF NOT EXISTS yield_positions (
    address TEXT PRIMARY KEY,
    principal DOUBLE PRECISION DEFAULT 0,
    accrued DOUBLE PRECISION DEFAULT 0,
    apy DOUBLE PRECISION DEFAULT 3.5,
    last_accrual DOUBLE PRECISION
);

CREATE TABLE IF NOT EXISTS balances (
    address TEXT PRIMARY KEY,
    available DOUBLE PRECISION DEFAULT 0,
    escrow DOUBLE PRECISION DEFAULT 0
);
"""

_QMARK_RE = re.compile(r"\?")

# DATABASE_URL is Neon's pooled (PgBouncer) connection string, injected by
# the Vercel Postgres (Neon) marketplace integration.
_DATABASE_URL = os.environ.get("DATABASE_URL", "")
_pool: ConnectionPool | None = None


def _get_pool() -> ConnectionPool:
    global _pool
    if _pool is None:
        _pool = ConnectionPool(
            _DATABASE_URL,
            min_size=1,
            max_size=5,
            kwargs={"row_factory": dict_row},
            open=True,
        )
    return _pool


class _CursorProxy:
    """Mimics the slice of sqlite3's cursor interface our call sites use.
    `lastrowid` is captured eagerly at execute() time (see _ConnProxy) —
    NOT lazily on access. Callers read it after their `with db.connect()`
    block has already exited and other queries (e.g. db.log_agent) may have
    run on a recycled pooled connection in between; a lazy `SELECT lastval()`
    at access time would pick up whatever sequence that other query touched
    last, not the id from this cursor's own insert."""

    def __init__(self, cur, lastrowid=None):
        self._cur = cur
        self.lastrowid = lastrowid

    def fetchone(self):
        return self._cur.fetchone()

    def fetchall(self):
        return self._cur.fetchall()


# Tables with a SERIAL/IDENTITY `id` primary key — the rest key off a
# natural TEXT primary key (address) and have no id to RETURN.
_SERIAL_ID_TABLES = {
    "invoices", "contracts", "contract_executions", "payments",
    "disputes", "credit_events", "agent_logs",
}
_INSERT_TABLE_RE = re.compile(r"^\s*INSERT\s+INTO\s+(\w+)", re.IGNORECASE)


class _ConnProxy:
    """Mimics sqlite3.Connection.execute(), translating `?` placeholders
    to psycopg's `%s` so the ~15 existing route/agent files need no changes."""

    def __init__(self, real_conn):
        self._conn = real_conn

    def execute(self, sql, params=()):
        translated = _QMARK_RE.sub("%s", sql)
        cur = self._conn.cursor()

        match = _INSERT_TABLE_RE.match(translated)
        wants_id = (
            match is not None
            and match.group(1).lower() in _SERIAL_ID_TABLES
            and "RETURNING" not in translated.upper()
        )
        if wants_id:
            translated = translated.rstrip().rstrip(";") + " RETURNING id"

        cur.execute(translated, params)

        lastrowid = None
        if wants_id:
            row = cur.fetchone()
            lastrowid = row["id"] if row else None
        return _CursorProxy(cur, lastrowid)

    def executescript(self, sql):
        cur = self._conn.cursor()
        cur.execute(sql)

    def commit(self):
        self._conn.commit()


def init_db():
    with connect() as conn:
        conn.executescript(SCHEMA)


@contextmanager
def connect():
    with _get_pool().connection() as conn:
        proxy = _ConnProxy(conn)
        yield proxy
        conn.commit()


def rows_to_dicts(rows):
    return [dict(r) for r in rows]


def log_agent(action: str, detail: str, address: str | None = None):
    with connect() as conn:
        conn.execute(
            "INSERT INTO agent_logs (address, action, detail, created_at) VALUES (?, ?, ?, ?)",
            (address, action, detail, time.time()),
        )
