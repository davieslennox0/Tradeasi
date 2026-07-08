# Deployment Guide

**Split deployment:** frontend (Expo web export, static) on **Vercel**; backend
(FastAPI + SQLite + APScheduler) on the **Vultr VPS** `45.77.157.120`, port 8004.
The backend needs persistent disk and a long-running process for the agent's
60-second polling loop — Vercel's serverless functions are stateless and
short-lived, so they can't host it as-is (see docs/architecture.md if that
tradeoff ever needs revisiting).

## 0. Prerequisites

- Arc testnet: chain ID `5042002`, RPC `https://rpc.testnet.arc.network`,
  explorer `https://testnet.arcscan.app` (verified via docs.arc.io).
- USDC on Arc testnet: `0x3600000000000000000000000000000000000000` (native gas; 6-decimal ERC-20 interface).
- Fund the deployer + agent wallets: https://faucet.circle.com
- Request StableFX + USYC testnet access:
  email **customer-support@circle.com**, subject
  *"Circle Hackathon - USYC or StableFX testnet request"*.
  Until granted the backend uses yfinance rates + mock 3.5% yield.

## 1. Deploy contracts

```bash
npm install --legacy-peer-deps
cp .env.example .env   # fill DEPLOYER_PRIVATE_KEY, AGENT_ADDRESS
npm run deploy:arc
# → deployed-addresses.json; copy ACCOUNT/VAULT/STREAM/CREDIT/YIELD addresses into .env
```

Then seed the vault so it can pay advances:

```bash
# approve + fundPool(amount) from any funded wallet, e.g. via hardhat console
```

## 2. Backend (pm2)

```bash
ssh root@45.77.157.120
mkdir -p /home/tradeasi && cd /home/tradeasi
# rsync the backend/ directory + .env here
pip install -r backend/requirements.txt --break-system-packages
pm2 start backend/ecosystem.config.js
pm2 save
```

Check port 8004 is free first (`ss -tlnp | grep 8004`) — override with `PORT` if not.

## 3. Caddy

```caddyfile
tradeasi.xyz {
    root * /home/tradeasi/web
    file_server
    try_files {path} /index.html

    handle /api/* {
        uri strip_prefix /api
        reverse_proxy localhost:8004
    }
}
```

Set the app's API base to `https://tradeasi.xyz/api` (or serve
`api.tradeasi.xyz` as its own site block reverse-proxying 8004).

## 4. Frontend (Vercel)

`vercel.json` at the repo root already defines the build:

```json
{
  "buildCommand": "npx expo export --platform web",
  "outputDirectory": "dist",
  "rewrites": [{ "source": "/(.*)", "destination": "/index.html" }]
}
```

```bash
npx vercel          # first deploy — link the project
npx vercel --prod    # production deploy
```

Set `EXPO_PUBLIC_API_URL` in the Vercel project's environment variables to
point the static build at the backend (e.g. `https://api.tradeasi.xyz`) —
`lib/api.ts` reads it at build time, so no code change is needed to point
preview vs. production deployments at different backends.

**Alternative (no Vercel):** the same `dist/` output can be rsynced to the
Vultr box behind Caddy, per the original single-VPS plan:

```bash
npx expo export --platform web
rsync -av dist/ root@45.77.157.120:/home/tradeasi/web/
```

## 5. Mobile builds

```bash
eas build --platform android --profile preview   # APK download link
eas build --platform ios --profile preview
eas submit --platform ios                        # TestFlight
```

## Environment variables (backend/.env)

See `.env.example` — critical ones:

| Var | Purpose |
|---|---|
| `AGENT_PRIVATE_KEY` | signer for releaseAdvance/settle/execute/resolve/update (never commit) |
| `GROQ_API_KEY` | agent reasoning via Groq (falls back to deterministic rules if unset or rate-limited) |
| `GROQ_MODEL` | defaults to `llama-3.3-70b-versatile` |
| `CIRCLE_API_KEY` / `CIRCLE_APP_ID` | Programmable Wallets onboarding (demo addresses if unset) |
| `VAULT_ADDRESS` etc. | deployed contract addresses |
| `DISPUTE_WINDOW_SECONDS` | 72 for demo, 259200 for prod |

## Submission checklist

- [ ] 5 contracts deployed on Arc testnet (addresses in README)
- [ ] Vault funded with pool liquidity
- [ ] Circle Programmable Wallets onboarding working
- [ ] Invoice advance flow end-to-end on testnet
- [ ] Supplier contract deploy + execution on testnet
- [ ] FX conversion (StableFX or yfinance fallback)
- [ ] Yield sweep (USYC or mock fallback)
- [ ] CCTP bridge entry in Settings
- [ ] Credit passport updating on settlement
- [ ] Agent tab streaming live logs + manual trigger
- [ ] PWA at tradeasi.xyz · Android APK · iOS TestFlight
- [ ] Architecture diagram + 3-min demo video
- [ ] Circle Product Feedback doc (4 sections)
