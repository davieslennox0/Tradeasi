# Circle Product Feedback — Tradeasi

*Fill the bracketed sections from real integration experience before submitting —
judges read this document carefully.*

## 1. Which Circle products did you use, and how?

- **USDC (Arc native)** — settlement and account currency for every flow: invoice
  advances, escrow, supplier payments, FX legs. Using the 6-decimal ERC-20
  interface at `0x36…00` over the 18-decimal native balance worked, but the
  dual-decimals model deserves a prominent docs callout.
- **Programmable Wallets** — developer-controlled wallets created at business
  onboarding (`/auth/register`); no seed phrase for SME users.
- **Gateway** — treasury routing for supplier payouts (wallet
  `0x0077777d7EBA4688BDeF3E311b846F25870A19B9`).
- **CCTP v2 (domain 26)** — "Bring USDC from other chain" in Settings.
- **StableFX** — multi-currency settlement; access requested via
  customer-support@circle.com; shipped with a yfinance fallback in the meantime.
- **USYC** — idle-balance yield via the teller at `0x9fdF…105A`; mock 3.5% APY
  fallback while access is pending.
- **Nanopayments** — per-query FX oracle metering (`lib/nanopayments.ts`).

## 2. What worked well?

- [e.g. Arc RPC reliability, faucet UX, USDC-as-gas removing the "buy gas token"
  onboarding cliff for business users, CCTP v2 attestation latency…]

## 3. What was difficult or missing?

- StableFX + USYC testnet access being email-gated adds days of latency in a
  one-week hackathon — a self-serve toggle in the Circle console would remove
  the biggest integration blocker we hit.
- [e.g. Programmable Wallets ARC-TESTNET blockchain enum discoverability,
  Gateway docs for treasury flows, decimals mismatch between native (18) and
  ERC-20 (6) USDC representations…]

## 4. What would make you build on Circle in production?

- [e.g. StableFX GA with published spread schedules, USYC mainnet yield rails for
  non-US entities, Gateway SLAs, per-business sub-account support in
  Programmable Wallets…]
