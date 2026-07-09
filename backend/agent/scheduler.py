"""The agent's heartbeat — assesses pending invoices, settles delivered ones,
flags overdue advances, and sweeps idle balances. Triggered by Vercel Cron
(/api/agent/cron) on a schedule, or on demand via the Agent tab's manual
scan button (/api/agent/scan) — both call scan_cycle() directly."""
import logging
import time

import config
import db
from agent import assessor, executor, optimizer
import chain

log = logging.getLogger("tradeasi.scheduler")


def scan_cycle() -> dict:
    """One full agent pass. Returns a summary for the manual-trigger endpoint."""
    summary = {"assessed": 0, "settled": 0, "defaulted": 0, "swept": 0.0}

    with db.connect() as conn:
        pending = db.rows_to_dicts(conn.execute("SELECT id FROM invoices WHERE status = 'submitted'").fetchall())
        delivered = db.rows_to_dicts(conn.execute("SELECT id FROM invoices WHERE status = 'delivered'").fetchall())
        overdue = db.rows_to_dicts(conn.execute(
            "SELECT * FROM invoices WHERE status = 'advanced' AND deadline < ?", (time.time(),)
        ).fetchall())
        businesses = db.rows_to_dicts(conn.execute("SELECT address FROM businesses").fetchall())

    for inv in pending:
        try:
            assessor.assess_and_advance(inv["id"])
            summary["assessed"] += 1
        except Exception as e:
            log.error("assess failed for invoice %s: %s", inv["id"], e)

    for inv in delivered:
        try:
            executor.settle_invoice(inv["id"])
            summary["settled"] += 1
        except Exception as e:
            log.error("settle failed for invoice %s: %s", inv["id"], e)

    for inv in overdue:
        try:
            grace = config.DISPUTE_WINDOW_SECONDS
            if time.time() > inv["deadline"] + grace:
                chain.mark_default(inv["chain_id"]) if inv["chain_id"] is not None else None
                with db.connect() as conn:
                    conn.execute(
                        "UPDATE invoices SET status = 'defaulted', updated_at = ? WHERE id = ?",
                        (time.time(), inv["id"]),
                    )
                executor.update_credit(inv["seller"], success=False, volume=inv["amount"])
                db.log_agent(
                    "invoice_defaulted",
                    f"INV-{inv['id']:03d} passed deadline + dispute window; collateral forfeited",
                    inv["seller"],
                )
                summary["defaulted"] += 1
        except Exception as e:
            log.error("default handling failed for invoice %s: %s", inv["id"], e)

    for biz in businesses:
        try:
            summary["swept"] += optimizer.sweep_if_idle(biz["address"])
        except Exception as e:
            log.error("yield sweep failed for %s: %s", biz["address"], e)

    if any(v for v in summary.values()):
        db.log_agent("scan_cycle", f"Cycle complete: {summary}")
    return summary
