"""Central configuration — everything comes from .env, nothing hardcoded."""
import os
from pathlib import Path

from dotenv import load_dotenv

load_dotenv(Path(__file__).resolve().parent.parent / ".env")

# Arc testnet (verified from docs.arc.io)
ARC_RPC_URL = os.getenv("ARC_RPC_URL", "https://rpc.testnet.arc.network")
ARC_CHAIN_ID = int(os.getenv("ARC_CHAIN_ID", "5042002"))
ARC_EXPLORER = os.getenv("ARC_EXPLORER", "https://testnet.arcscan.app")

USDC_ADDRESS = os.getenv("USDC_ADDRESS", "0x3600000000000000000000000000000000000000")
USYC_TOKEN_ADDRESS = os.getenv("USYC_TOKEN_ADDRESS", "0xe9185F0c5F296Ed1797AaE4238D26CCaBEadb86C")
USYC_TELLER_ADDRESS = os.getenv("USYC_TELLER_ADDRESS", "0x9fdF14c5B14173D74C08Af27AebFf39240dC105A")

# Deployed Tradeasi contracts (filled after `npm run deploy:arc`)
ACCOUNT_ADDRESS = os.getenv("ACCOUNT_ADDRESS", "")
VAULT_ADDRESS = os.getenv("VAULT_ADDRESS", "")
STREAM_ADDRESS = os.getenv("STREAM_ADDRESS", "")
CREDIT_ADDRESS = os.getenv("CREDIT_ADDRESS", "")
YIELD_ADDRESS = os.getenv("YIELD_ADDRESS", "")

AGENT_PRIVATE_KEY = os.getenv("AGENT_PRIVATE_KEY", "")

CIRCLE_API_KEY = os.getenv("CIRCLE_API_KEY", "")
CIRCLE_APP_ID = os.getenv("CIRCLE_APP_ID", "")

# Pepper mixed into the hash of each business's login security code.
ACCESS_CODE_PEPPER = os.getenv("ACCESS_CODE_PEPPER", "tradeasi-dev-pepper")

PORT = int(os.getenv("PORT", "8004"))

DISPUTE_WINDOW_SECONDS = int(os.getenv("DISPUTE_WINDOW_SECONDS", "72"))
AGENT_POLL_SECONDS = int(os.getenv("AGENT_POLL_SECONDS", "60"))
YIELD_SWEEP_THRESHOLD = float(os.getenv("YIELD_SWEEP_THRESHOLD", "500"))
YIELD_APY_PASSTHROUGH = float(os.getenv("YIELD_APY_PASSTHROUGH", "3.5"))

VAULT_FEE_BPS = 200   # 2% invoice advance fee
STREAM_FEE_BPS = 30   # 0.3% supplier contract execution fee
FX_SPREAD_BPS = 60    # 0.6% FX conversion spread
