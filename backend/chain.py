"""Arc testnet interaction via web3.py. Every call degrades gracefully to
demo mode when contracts aren't deployed or the agent key is missing, so the
API works end-to-end off-chain during development."""
import json
import logging
from pathlib import Path

import config

log = logging.getLogger("tradeasi.chain")

try:
    from web3 import Web3
    w3 = Web3(Web3.HTTPProvider(config.ARC_RPC_URL, request_kwargs={"timeout": 15}))
except Exception:  # web3 not installed or RPC unreachable
    w3 = None

VAULT_ABI = json.loads("""[
 {"inputs":[{"name":"id","type":"uint256"}],"name":"releaseAdvance","outputs":[],"stateMutability":"nonpayable","type":"function"},
 {"inputs":[{"name":"id","type":"uint256"}],"name":"confirmDelivery","outputs":[],"stateMutability":"nonpayable","type":"function"},
 {"inputs":[{"name":"id","type":"uint256"}],"name":"settle","outputs":[],"stateMutability":"nonpayable","type":"function"},
 {"inputs":[{"name":"id","type":"uint256"},{"name":"sellerWins","type":"bool"}],"name":"resolveDispute","outputs":[],"stateMutability":"nonpayable","type":"function"},
 {"inputs":[{"name":"id","type":"uint256"}],"name":"markDefault","outputs":[],"stateMutability":"nonpayable","type":"function"}
]""")

STREAM_ABI = json.loads("""[
 {"inputs":[{"name":"id","type":"uint256"},{"name":"units","type":"uint256"}],"name":"execute","outputs":[],"stateMutability":"nonpayable","type":"function"}
]""")

CREDIT_ABI = json.loads("""[
 {"inputs":[{"name":"business","type":"address"},{"name":"success","type":"bool"},{"name":"volume","type":"uint256"}],"name":"update","outputs":[],"stateMutability":"nonpayable","type":"function"},
 {"inputs":[{"name":"business","type":"address"}],"name":"advanceRate","outputs":[{"name":"","type":"uint256"}],"stateMutability":"view","type":"function"}
]""")


def is_live() -> bool:
    """True when we can actually sign and send Arc transactions."""
    return bool(
        w3 is not None
        and config.AGENT_PRIVATE_KEY
        and config.VAULT_ADDRESS
        and w3.is_connected()
    )


def _send(contract_address: str, abi: list, fn_name: str, *args) -> str | None:
    """Sign and send an agent transaction. Returns tx hash or None in demo mode."""
    if not is_live():
        log.info("demo mode: skipping on-chain %s%s", fn_name, args)
        return None
    account = w3.eth.account.from_key(config.AGENT_PRIVATE_KEY)
    contract = w3.eth.contract(address=Web3.to_checksum_address(contract_address), abi=abi)
    tx = getattr(contract.functions, fn_name)(*args).build_transaction({
        "from": account.address,
        "nonce": w3.eth.get_transaction_count(account.address),
        "chainId": config.ARC_CHAIN_ID,
    })
    signed = account.sign_transaction(tx)
    tx_hash = w3.eth.send_raw_transaction(signed.raw_transaction)
    w3.eth.wait_for_transaction_receipt(tx_hash, timeout=60)
    return tx_hash.hex()


def release_advance(invoice_chain_id: int) -> str | None:
    return _send(config.VAULT_ADDRESS, VAULT_ABI, "releaseAdvance", invoice_chain_id)


def confirm_delivery(invoice_chain_id: int) -> str | None:
    return _send(config.VAULT_ADDRESS, VAULT_ABI, "confirmDelivery", invoice_chain_id)


def settle_invoice(invoice_chain_id: int) -> str | None:
    return _send(config.VAULT_ADDRESS, VAULT_ABI, "settle", invoice_chain_id)


def resolve_dispute(invoice_chain_id: int, seller_wins: bool) -> str | None:
    return _send(config.VAULT_ADDRESS, VAULT_ABI, "resolveDispute", invoice_chain_id, seller_wins)


def mark_default(invoice_chain_id: int) -> str | None:
    return _send(config.VAULT_ADDRESS, VAULT_ABI, "markDefault", invoice_chain_id)


def execute_contract(contract_chain_id: int, units: int) -> str | None:
    return _send(config.STREAM_ADDRESS, STREAM_ABI, "execute", contract_chain_id, units)


def update_credit(address: str, success: bool, volume_usdc: float) -> str | None:
    volume_units = int(volume_usdc * 1_000_000)  # USDC ERC-20 uses 6 decimals
    return _send(config.CREDIT_ADDRESS, CREDIT_ABI, "update", Web3.to_checksum_address(address) if w3 else address, success, volume_units)
