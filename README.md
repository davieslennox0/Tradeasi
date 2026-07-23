# Tradeasi — B2B Trade Finance Neobank on Arc

**Ignyte x Arc Hackathon | UAE → Global**

Tradeasi is the operating account for UAE SMEs doing cross-border trade — invoice
advances, programmable supplier payments, instant FX settlement, yield on idle
balances, and an on-chain credit passport — all on **Arc** (Circle's EVM L1 with
USDC as native gas), run by an **LLM agent (Groq)** acting as the bank's back-office.

- You get paid late → Tradeasi advances cash against invoices now.
- You pay suppliers in their currency → Tradeasi converts and settles instantly.
- You have recurring supplier relationships → Tradeasi automates the payments.
- You need credit but have no history → Tradeasi builds it from your transactions.

## Stack

| Layer | Tech |
|---|---|
| Frontend | Expo (React Native + web), expo-router, NativeWind, zustand, viem — deployed as a static build on **Vercel** |
| Backend | FastAPI (Python) on port 8004, SQLite, APScheduler, pm2 + Caddy — deployed on the Vultr VPS (Vercel serverless can't host the persistent scheduler) |
| AI agent | **Groq** (`llama-3.3-70b-versatile`) — assessment, execution, arbitration, optimization; deterministic rule fallback if Groq is unreachable or rate-limited |
| Chain | Arc testnet (chain ID `5042002`, RPC `https://rpc.testnet.arc.network`) — **contracts are live**, see addresses below |
| Circle | USDC · Programmable Wallets · Gateway · CCTP v2 · StableFX* · USYC* · Nanopayments |

\* StableFX and USYC require testnet access from Circle; the backend falls back to
yfinance FX rates and a 3.5% mock yield until granted (noted in the feedback doc).

## Deployed contracts (Arc testnet)

| Contract | Address |
|---|---|
| `TradeasiAccount` | `0x5E82398021c87448025e8217841E7FE4E79e2827` |
| `TradeasiVault` | `0xcEF6ba59B2325338A7F199FB7d63ed9B4acCaF6D` |
| `TradeasiStream` | `0xeC4eD02D4ac9a3bC88B406258ae6Da8aE500d8EB` |
| `TradeasiCredit` | `0xd9768f20CD66002fd5A36c58f312BDfA385768A1` |
| `TradeasiYield` | `0xEfF4C00755aadc1acC5A1c40197d9e8AA6044809` |

Agent/deployer wallet: `0x2D079FDCBC70b0E3323F2bA35B9EE016f43B3Ece` (funded, 40 USDC).
The vault still needs pool liquidity via `fundPool()` before it can pay out advances.

## Repo layout

```
app/          app/index.tsx = public marketing site (web root "/"); app/app/ = the product
              (auth flow, 5 tabs, send/receive/invoice/contract/dispute/fx/credit) at "/app"
components/   BalanceCard, CreditMeter (arc gauge), EscrowTimeline, InvoiceCard, …
contracts/    TradeasiAccount / Vault / Stream / Credit / Yield (.sol) + deploy script
lib/          arc (viem), circle, gateway, cctp, stablefx, usyc, nanopayments, agent
store/        zustand stores: auth, account, finance, pay, agent
backend/      FastAPI app: routes/, models/, agent/ (brain, assessor, executor, arbitrator, optimizer, scheduler)
docs/         architecture, deployment, Circle product feedback, demo script
```

## Quick start

### 1. Contracts (Arc testnet) — already deployed, redeploy only if needed

```bash
npm install --legacy-peer-deps
cp .env.example .env          # DEPLOYER_PRIVATE_KEY / AGENT_PRIVATE_KEY already set for the funded wallet
npm run compile
npm run deploy:arc            # writes deployed-addresses.json → copy into .env
```

### 2. Backend (Vultr VPS)

```bash
cd backend
python3 -m venv .venv && .venv/bin/pip install -r requirements.txt
# .env needs GROQ_API_KEY for live agent reasoning (rule-based fallback otherwise)
.venv/bin/uvicorn main:app --host 0.0.0.0 --port 8004
```

The agent polls every 60s (assess pending invoices → settle delivered → flag
defaults → sweep idle balances to yield). `POST /agent/scan` triggers a cycle
manually — wired to the button on the Agent tab for demos.

### 3. Frontend (Vercel)

```bash
npm run web              # local dev server
npx expo export --platform web && npx vercel --prod   # deploy static build to Vercel
npm run android          # or: eas build --platform android --profile preview
```

Set `EXPO_PUBLIC_API_URL` in the Vercel project settings to the backend's public
URL — `vercel.json` at the repo root drives the build.

## Smart contracts

| Contract | Purpose |
|---|---|
| `TradeasiAccount` | @handle → wallet registry for business accounts |
| `TradeasiVault` | Invoice escrow: collateral lock, agent-released advances (80–90% minus 2% fee), settlement, disputes, defaults |
| `TradeasiStream` | Programmable supplier payments: price × units per cycle, agent-executed on delivery, 0.3% fee |
| `TradeasiCredit` | On-chain credit passport: 300–850 score, +10 per settlement / −50 per default, blacklist at 3 defaults |
| `TradeasiYield` | Idle-balance routing into USYC via the Circle teller, 3.5% APY passthrough |

The agent wallet is the only signer allowed to release advances, settle, execute
contract payments, resolve disputes, and update credit — the Claude back-office
holds that key on the server.

## Docs

- [Architecture](docs/architecture.md)
- [Deployment guide](docs/deployment.md)
- [Circle product feedback](docs/circle-feedback.md)
- [Demo script](docs/demo-script.md)
