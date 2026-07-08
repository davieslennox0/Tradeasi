# Demo Script (3-minute video)

**0:00–0:30 — Problem.** UAE SME waits 60 days for invoice payment. Can't pay its
London supplier. Bank account earns nothing. SWIFT takes 3 days and costs 4%.

**0:30–1:00 — Onboarding.** Sign up → claim `@alrashid-trading` → Circle
Programmable Wallet created. No seed phrase, no crypto knowledge.

**1:00–1:40 — Invoice advance.** Submit $10,000 invoice → Claude agent assesses in
seconds (show Agent tab log line) → 85% advance ($8,500 minus fee) hits the account
immediately → escrow timeline shows holdback + collateral → buyer confirms
delivery → agent settles automatically, credit score ticks +10.

**1:40–2:10 — Supplier contract.** Deploy once with Al-Hassan Textiles: 500
units/month @ $20 → 120 units confirmed → $2,392.80 sent automatically (0.3% fee).
No invoice, no approval, no delay.

**2:10–2:35 — FX payment.** Send $500 USDC → Rahman Corp receives 1,836 AED
instantly at the live rate → 0.6% spread, no SWIFT, no correspondent bank.

**2:35–2:50 — Yield + credit.** Idle balance auto-swept to USYC at 3.5% APY (badge
on Account tab) → credit passport arc gauge fills with every settlement.

**2:50–3:00 — Stack.** Arc settlement · Circle Wallets · Gateway · CCTP · StableFX ·
USYC · Nanopayments · Claude API agent back-office.

## Demo prep

1. `POST /agent/scan` button on the Agent tab forces an immediate cycle — don't wait 60s on camera.
2. Seed two businesses + balances beforehand; keep a funded buyer for settlement.
3. Set `DISPUTE_WINDOW_SECONDS=72` so a default can be shown if asked.
