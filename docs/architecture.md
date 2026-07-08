# Tradeasi Architecture

```mermaid
flowchart TB
    subgraph Client["Expo App (PWA · Android · iOS)"]
        UI[5 tabs: Account · Finance · Pay · Agent · Settings]
        Stores[zustand stores]
        UI --> Stores
    end

    subgraph Backend["FastAPI · api.tradeasi.xyz:8004"]
        Routes[routes: auth · account · invoices · contracts<br/>payments · fx · disputes · credit · agent · settings]
        DB[(SQLite<br/>off-chain cache)]
        Sched[APScheduler 60s loop]
        subgraph Agent["Claude agent back-office"]
            Brain[brain.py — claude-sonnet-4-6]
            Assessor[assessor: invoice credit]
            Executor[executor: payments + settlement]
            Arbitrator[arbitrator: disputes]
            Optimizer[optimizer: FX timing + yield]
        end
        Routes --> DB
        Routes --> Agent
        Sched --> Agent
        Agent --> DB
    end

    subgraph Arc["Arc testnet (chain 5042002, USDC native gas)"]
        Account[TradeasiAccount<br/>handle registry]
        Vault[TradeasiVault<br/>invoice escrow]
        Stream[TradeasiStream<br/>supplier contracts]
        Credit[TradeasiCredit<br/>credit passport]
        Yield[TradeasiYield<br/>USYC routing]
    end

    subgraph Circle["Circle infrastructure"]
        PW[Programmable Wallets<br/>business onboarding]
        GW[Gateway<br/>treasury routing]
        CCTP[CCTP v2<br/>cross-chain USDC, domain 26]
        SFX[StableFX<br/>multi-currency settlement]
        USYC[USYC teller<br/>yield on idle balances]
        Nano[Nanopayments<br/>per-query FX oracle]
    end

    Stores -->|REST| Routes
    Stores -->|viem reads| Arc
    Agent -->|agent-signed txs| Vault
    Agent --> Stream
    Agent --> Credit
    Agent --> Yield
    Routes --> PW
    Routes --> SFX
    Yield --> USYC
    Vault ---|USDC| Arc
    CCTP --> Arc
    GW --> Arc
    Optimizer --> Nano
```

## Money flow: invoice advance

1. Seller submits invoice (buyer, amount, collateral, deadline) → collateral locked in `TradeasiVault`.
2. Claude assesses: buyer/seller credit scores, volume history, collateral ratio → `{approved, advance_rate 60–90%, risk_flags}`.
3. Agent calls `releaseAdvance` — seller receives `amount × rate − 2% fee` instantly from pooled liquidity.
4. Buyer confirms delivery (`confirmDelivery`) → agent `settle`s: buyer pays full amount to the vault; the vault recoups the advance + fee and forwards holdback + collateral to the seller.
5. `TradeasiCredit.update(seller, success=true, volume)` → score +10, unlocking higher advance rates.

Disputes freeze the flow; both parties submit evidence; Claude arbitrates and the
agent executes `resolveDispute(sellerWins)`. Deadline + dispute-window overruns
are marked default: collateral to buyer, score −50, blacklist at 3 defaults.

## Trust model

- The **agent key** is the only signer for advances, settlements, executions, dispute
  resolutions, and credit updates. It lives server-side; Claude decides, the executor signs.
- SMEs hold Circle Programmable Wallets (no seed phrase); client transactions
  (collateral deposit, contract deploy) are user-signed via the Circle SDK.
- SQLite mirrors chain state for fast reads; the chain remains the source of truth
  for escrowed funds. Off-chain balances enforce the same invariants (no negative
  balances — mirrored `transferFrom` semantics).

## Revenue capture

| Stream | Where it accrues |
|---|---|
| 2% invoice advance fee | retained in `TradeasiVault` at settlement |
| 0.6% FX spread | captured in `/fx/convert` and `/payments/send` legs |
| 0.3% execution fee | retained in `TradeasiStream` per execution |
| Tier subscriptions | `businesses.tier` (starter/growth/enterprise) |
| 1.3% yield margin | USYC APY (~4.8%) minus 3.5% passthrough in `TradeasiYield` |
