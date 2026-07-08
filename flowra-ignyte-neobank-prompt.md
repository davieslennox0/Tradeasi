# Flowra — Claude Code Build Prompt
**B2B Trade Finance Neobank on Arc | Ignyte x Arc Hackathon | Deadline: July 13, 2026**

---

## What You're Building

Flowra is a B2B trade finance neobank built on Arc (Circle's EVM L1, USDC as native gas). It is the operating account for UAE SMEs doing cross-border trade — import, export, supplier payments, contractor payroll, invoice financing — all from one account, powered by Circle's infrastructure stack.

Unlike a consumer neobank, Flowra is built entirely around the reality of B2B commerce:
- You get paid late. Flowra advances you cash against invoices now.
- You pay suppliers in their currency. Flowra converts and settles instantly.
- You have recurring supplier relationships. Flowra automates the payments.
- You need credit but have no credit history. Flowra builds it from your transactions.

The AI agent (Claude API) is the bank's back-office — assessing credit, executing payments, monitoring positions, and flagging risks autonomously.

**Tracks targeted:**
1. Best Cross-Border Payments & Remittances — $5,000 (UAE → Global)
2. Best SME Trade Finance & Working Capital — $5,000
3. Best Agentic Economy Experience — $4,000

**Circle products used:**
- USDC — primary settlement currency
- Circle Programmable Wallets — business account onboarding
- Circle Gateway — treasury routing, supplier payouts, settlement
- CCTP + Bridge Kit — cross-chain USDC movement
- StableFX — FX-aware multi-currency settlement (request access)
- USYC — yield on idle account balance (request access)
- Nanopayments — per-query FX oracle data feeds

---

## Business Model

### Revenue Stream 1: Invoice Advance Fee
When an SME advances against an invoice, Flowra charges 1.5–2.5% of the invoice value.
```
$10,000 invoice → $150–250 to Flowra
SME receives $7,750–7,850 immediately
```
UAE banks charge 3–5% and take a week. Flowra is cheaper and instant.

### Revenue Stream 2: FX Conversion Spread
On every cross-currency payment, Flowra captures 0.5–0.8% above interbank rate.
```
Dubai buyer pays AED → London supplier receives GBP
Flowra routes through StableFX
Captures spread invisibly on both legs
```

### Revenue Stream 3: Subscription Execution Fee
Every automated supplier payment via programmable contract: 0.3% per execution.
```
$10,000/month supplier contract
Flowra earns $30/month per contract
SME with 5 contracts = $150/month passive
```

### Revenue Stream 4: Account Tier
- **Starter** (free): 2 invoice advances/month, 3 supplier contracts, basic dashboard
- **Growth** ($49/month): unlimited advances, unlimited contracts, priority agent processing
- **Enterprise** ($199/month): dedicated agent, custom FX rates, API access, white-label

### Revenue Stream 5: Yield Margin
Idle account balances swept into USYC earn ~4.8% APY. Flowra passes 3.5% to the SME and retains 1.3% margin. Win-win — SME earns more than a bank savings account, Flowra earns yield margin on float.

### Revenue Stream 6: Credit Passport Premium
$29/month for full credit score breakdown, verified badge, and priority access to higher advance rates. Basic score is always free.

### Unit Economics
```
100 SMEs on platform

Invoice advances (avg 3/month @ $8,000):
Fee at 2%: $160/invoice × 300 = $48,000/month

FX conversions (50% of volume):
0.6% spread on $1.2M: $7,200/month

Subscription contracts (avg 4 per SME):
0.3% on $4M monthly: $12,000/month

Account tiers (60% Growth):
$49 × 60: $2,940/month

Yield margin on $2M idle float:
1.3%/12: $2,167/month

Total MRR: ~$72,000
ARR: ~$864,000

At 1,000 SMEs: $8.64M ARR
```

---

## Tech Stack

### Frontend
- **Expo (React Native)** with web support — PWA + Android APK + iOS TestFlight
- **expo-router** for file-based navigation
- **NativeWind** (Tailwind for React Native) for styling
- **viem** for Arc contract interactions
- **@circle-fin/w3s-pw-web-sdk** for Circle Programmable Wallets
- **victory-native** for charts
- **zustand** for state management
- **react-native-qrcode-svg** for payment QR codes
- **expo-camera** for QR scanning

### Backend
- **FastAPI** (Python) on Vultr VPS (45.77.157.120), port 8004
- **pm2** process management
- **Caddy** reverse proxy at api.flowra.xyz
- **SQLite** for off-chain state caching
- **APScheduler** for agent polling loop (60s intervals)

### AI Agent
- **Claude API** (claude-sonnet-4-6) — bank's autonomous back-office
- Assesses invoice creditworthiness
- Executes supplier payments on delivery confirmation
- Monitors account positions and flags risks
- Arbitrates payment disputes
- Optimizes FX conversion timing

### Blockchain (Arc testnet)
- Chain ID + RPC: fetch from https://docs.arc.io
- USDC address on Arc: fetch from Circle docs
- **FlowraAccount.sol** — business account registry
- **FlowraVault.sol** — invoice advance escrow + settlement
- **FlowraStream.sol** — programmable supplier payment contracts
- **FlowraCredit.sol** — on-chain credit passport per business
- **FlowraYield.sol** — USYC yield routing for idle balances

---

## Project Structure

```
flowra/
├── app/
│   ├── (auth)/
│   │   ├── index.tsx              # Splash — "Your business bank, rebuilt"
│   │   ├── login.tsx              # Google sign-in via Circle Programmable Wallets
│   │   └── onboard.tsx            # Business name, type, country, home currency
│   ├── (tabs)/
│   │   ├── _layout.tsx            # Bottom tabs: Account | Finance | Pay | Agent | Settings
│   │   ├── account.tsx            # Main account dashboard
│   │   ├── finance.tsx            # Invoice advances + credit passport
│   │   ├── pay.tsx                # Supplier payments + contracts
│   │   ├── agent.tsx              # Agent activity log + insights
│   │   └── settings.tsx           # Profile, tier, CCTP bridge, notifications
│   ├── send.tsx                   # Send payment (handle or address)
│   ├── receive.tsx                # Receive payment QR
│   ├── invoice-new.tsx            # Submit invoice for advance
│   ├── invoice-detail.tsx         # Invoice status + escrow timeline
│   ├── contract-new.tsx           # Deploy supplier payment contract
│   ├── contract-detail.tsx        # Contract usage + execution history
│   ├── dispute.tsx                # Raise + track payment dispute
│   ├── fx-convert.tsx             # Currency conversion screen
│   └── credit-passport.tsx        # Full credit score + history
├── components/
│   ├── BalanceCard.tsx            # Account balance with currency
│   ├── InvoiceCard.tsx            # Invoice list item + status
│   ├── ContractCard.tsx           # Supplier contract list item
│   ├── AgentLogItem.tsx           # Single agent action entry
│   ├── CreditMeter.tsx            # Circular credit score display
│   ├── EscrowTimeline.tsx         # Visual escrow progress
│   ├── CurrencyFlag.tsx           # Currency + flag pill
│   ├── YieldBadge.tsx             # APY display badge
│   └── TransactionRow.tsx         # Transaction history item
├── contracts/
│   ├── FlowraAccount.sol          # Business account + handle registry
│   ├── FlowraVault.sol            # Invoice escrow + advance logic
│   ├── FlowraStream.sol           # Programmable supplier payments
│   ├── FlowraCredit.sol           # On-chain credit passport
│   ├── FlowraYield.sol            # USYC yield routing for idle balances
│   └── deploy/
│       └── deploy.ts              # Deploy all to Arc testnet
├── lib/
│   ├── arc.ts                     # viem Arc client + contract instances
│   ├── circle.ts                  # Circle Programmable Wallets
│   ├── gateway.ts                 # Circle Gateway treasury routing
│   ├── cctp.ts                    # CCTP cross-chain bridge
│   ├── stablefx.ts                # StableFX rate fetching + conversion
│   ├── usyc.ts                    # USYC yield deposit/withdraw
│   ├── nanopayments.ts            # Per-query FX oracle payments
│   └── agent.ts                   # Claude API agent calls
├── store/
│   ├── auth.ts                    # Business profile + wallet
│   ├── account.ts                 # Balance, transactions, yield
│   ├── finance.ts                 # Invoices + credit score
│   ├── pay.ts                     # Contracts + payment history
│   └── agent.ts                   # Agent logs + status
├── backend/
│   ├── main.py
│   ├── agent/
│   │   ├── brain.py               # Claude API — all agent reasoning
│   │   ├── assessor.py            # Invoice credit assessment
│   │   ├── executor.py            # Contract payment execution
│   │   ├── arbitrator.py          # Dispute resolution
│   │   └── optimizer.py           # FX timing + yield optimization
│   ├── routes/
│   │   ├── auth.py                # Business registration + login
│   │   ├── account.py             # Balance, transactions, yield
│   │   ├── invoices.py            # Invoice CRUD + advance flow
│   │   ├── contracts.py           # Supplier contract management
│   │   ├── payments.py            # Send + receive payments
│   │   ├── fx.py                  # FX rates + conversion quotes
│   │   ├── disputes.py            # Dispute management
│   │   ├── credit.py              # Credit passport endpoints
│   │   └── agent.py               # Agent logs + manual trigger
│   ├── models/
│   │   ├── business.py
│   │   ├── invoice.py
│   │   ├── contract.py
│   │   └── dispute.py
│   └── ecosystem.config.js
├── app.json
├── eas.json
└── hardhat.config.ts
```

---

## Smart Contracts

### FlowraAccount.sol
```solidity
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

contract FlowraAccount {
    mapping(bytes32 => address) public handles;   // @handle → wallet
    mapping(address => string) public names;       // wallet → @handle
    mapping(address => bool) public registered;

    event BusinessRegistered(address wallet, string handle);

    function register(string calldata handle) external {
        bytes32 key = keccak256(abi.encodePacked(handle));
        require(handles[key] == address(0), "Handle taken");
        require(!registered[msg.sender], "Already registered");
        handles[key] = msg.sender;
        names[msg.sender] = handle;
        registered[msg.sender] = true;
        emit BusinessRegistered(msg.sender, handle);
    }

    function resolve(string calldata handle) external view returns (address) {
        return handles[keccak256(abi.encodePacked(handle))];
    }
}
```

### FlowraVault.sol
```solidity
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC20/IERC20.sol";

contract FlowraVault {
    IERC20 public immutable usdc;
    address public agent;
    uint256 public feeBps = 200; // 2%
    uint256 public nextId;

    enum Status { Pending, Advanced, Delivered, Settled, Disputed, Resolved }

    struct Invoice {
        address seller;
        address buyer;
        uint256 amount;
        uint256 advance;
        uint256 holdback;
        uint256 collateral;
        uint256 deadline;
        Status status;
    }

    mapping(uint256 => Invoice) public invoices;

    event InvoiceCreated(uint256 id, address seller, uint256 amount);
    event AdvanceReleased(uint256 id, uint256 amount);
    event InvoiceSettled(uint256 id);
    event DisputeRaised(uint256 id);
    event DisputeResolved(uint256 id, bool sellerWins);

    constructor(address _usdc, address _agent) {
        usdc = IERC20(_usdc);
        agent = _agent;
    }

    function createInvoice(
        address buyer,
        uint256 amount,
        uint256 collateral,
        uint256 deadline
    ) external returns (uint256) {
        uint256 id = nextId++;
        uint256 fee = (amount * feeBps) / 10000;
        uint256 advance = ((amount * 80) / 100) - fee;
        uint256 holdback = amount - (advance + fee);

        usdc.transferFrom(msg.sender, address(this), collateral);

        invoices[id] = Invoice({
            seller: msg.sender,
            buyer: buyer,
            amount: amount,
            advance: advance,
            holdback: holdback,
            collateral: collateral,
            deadline: deadline,
            status: Status.Pending
        });

        emit InvoiceCreated(id, msg.sender, amount);
        return id;
    }

    function releaseAdvance(uint256 id) external {
        require(msg.sender == agent, "Agent only");
        Invoice storage inv = invoices[id];
        require(inv.status == Status.Pending);
        inv.status = Status.Advanced;
        usdc.transfer(inv.seller, inv.advance);
        emit AdvanceReleased(id, inv.advance);
    }

    function confirmDelivery(uint256 id) external {
        Invoice storage inv = invoices[id];
        require(msg.sender == inv.buyer || msg.sender == agent);
        require(inv.status == Status.Advanced);
        inv.status = Status.Delivered;
    }

    function settle(uint256 id) external {
        require(msg.sender == agent, "Agent only");
        Invoice storage inv = invoices[id];
        require(inv.status == Status.Delivered);
        usdc.transferFrom(inv.buyer, address(this), inv.holdback);
        usdc.transfer(inv.seller, inv.holdback + inv.collateral);
        inv.status = Status.Settled;
        emit InvoiceSettled(id);
    }

    function raiseDispute(uint256 id) external {
        Invoice storage inv = invoices[id];
        require(msg.sender == inv.buyer || msg.sender == inv.seller);
        require(inv.status == Status.Advanced || inv.status == Status.Delivered);
        inv.status = Status.Disputed;
        emit DisputeRaised(id);
    }

    function resolveDispute(uint256 id, bool sellerWins) external {
        require(msg.sender == agent, "Agent only");
        Invoice storage inv = invoices[id];
        require(inv.status == Status.Disputed);
        if (sellerWins) {
            usdc.transfer(inv.seller, inv.collateral + inv.holdback);
        } else {
            usdc.transfer(inv.buyer, inv.collateral);
        }
        inv.status = Status.Resolved;
        emit DisputeResolved(id, sellerWins);
    }

    function markDefault(uint256 id) external {
        require(msg.sender == agent, "Agent only");
        Invoice storage inv = invoices[id];
        require(block.timestamp > inv.deadline);
        require(inv.status == Status.Advanced);
        usdc.transfer(inv.buyer, inv.collateral);
        inv.status = Status.Resolved;
    }
}
```

### FlowraStream.sol
```solidity
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC20/IERC20.sol";

contract FlowraStream {
    IERC20 public immutable usdc;
    address public agent;
    uint256 public feeBps = 30; // 0.3%
    uint256 public nextId;

    enum Status { Active, Paused, Terminated }

    struct Contract {
        address payer;
        address payee;
        uint256 pricePerUnit;
        uint256 maxUnitsPerCycle;
        uint256 cycleSeconds;
        uint256 cycleStart;
        uint256 unitsThisCycle;
        Status status;
        string description;
    }

    mapping(uint256 => Contract) public contracts;

    event ContractDeployed(uint256 id, address payer, address payee, string description);
    event PaymentExecuted(uint256 id, uint256 units, uint256 net);
    event ContractTerminated(uint256 id);

    constructor(address _usdc, address _agent) {
        usdc = IERC20(_usdc);
        agent = _agent;
    }

    function deploy(
        address payee,
        uint256 pricePerUnit,
        uint256 maxUnitsPerCycle,
        uint256 cycleSeconds,
        string calldata description
    ) external returns (uint256) {
        uint256 id = nextId++;
        contracts[id] = Contract({
            payer: msg.sender,
            payee: payee,
            pricePerUnit: pricePerUnit,
            maxUnitsPerCycle: maxUnitsPerCycle,
            cycleSeconds: cycleSeconds,
            cycleStart: block.timestamp,
            unitsThisCycle: 0,
            status: Status.Active,
            description: description
        });
        emit ContractDeployed(id, msg.sender, payee, description);
        return id;
    }

    function execute(uint256 id, uint256 units) external {
        require(msg.sender == agent, "Agent only");
        Contract storage c = contracts[id];
        require(c.status == Status.Active);

        if (block.timestamp >= c.cycleStart + c.cycleSeconds) {
            c.unitsThisCycle = 0;
            c.cycleStart = block.timestamp;
        }

        require(c.unitsThisCycle + units <= c.maxUnitsPerCycle, "Cycle limit exceeded");

        uint256 gross = c.pricePerUnit * units;
        uint256 fee = (gross * feeBps) / 10000;
        uint256 net = gross - fee;

        c.unitsThisCycle += units;
        usdc.transferFrom(c.payer, c.payee, net);
        usdc.transferFrom(c.payer, address(this), fee);
        emit PaymentExecuted(id, units, net);
    }

    function terminate(uint256 id) external {
        Contract storage c = contracts[id];
        require(msg.sender == c.payer || msg.sender == agent);
        c.status = Status.Terminated;
        emit ContractTerminated(id);
    }
}
```

### FlowraCredit.sol
```solidity
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

contract FlowraCredit {
    address public agent;

    struct Profile {
        uint256 score;           // 300–850
        uint256 settled;
        uint256 defaulted;
        uint256 totalVolume;
        bool blacklisted;
    }

    mapping(address => Profile) public profiles;

    event ScoreUpdated(address business, uint256 score);
    event Blacklisted(address business);

    constructor(address _agent) { agent = _agent; }

    function update(address business, bool success, uint256 volume) external {
        require(msg.sender == agent, "Agent only");
        Profile storage p = profiles[business];
        if (p.score == 0) p.score = 500;

        if (success) {
            p.settled++;
            p.totalVolume += volume;
            p.score = p.score >= 840 ? 850 : p.score + 10;
        } else {
            p.defaulted++;
            p.score = p.score <= 50 ? 300 : p.score - 50;
            if (p.defaulted >= 3) {
                p.blacklisted = true;
                emit Blacklisted(business);
            }
        }
        emit ScoreUpdated(business, p.score);
    }

    function advanceRate(address business) external view returns (uint256) {
        if (profiles[business].blacklisted) return 0;
        uint256 s = profiles[business].score;
        if (s >= 800) return 90;
        if (s >= 700) return 85;
        if (s >= 500) return 80;
        if (s >= 400) return 70;
        return 60;
    }
}
```

---

## AI Agent

```python
# backend/agent/brain.py
import anthropic, json

client = anthropic.Anthropic()

SYSTEM = """
You are Flowra's autonomous trade finance agent — the back-office of a B2B neobank on Arc blockchain.
Your responsibilities:
1. Assess invoice creditworthiness before releasing advances
2. Execute supplier payments when delivery is confirmed
3. Arbitrate payment disputes fairly and decisively
4. Optimize FX conversion timing and yield on idle balances
5. Flag risks in the business's financial position

Always respond in valid JSON only. No preamble. No markdown fences.
Be conservative: protect the protocol before serving the SME.
"""

async def assess_invoice(data: dict) -> dict:
    r = client.messages.create(
        model="claude-sonnet-4-6",
        max_tokens=500,
        system=SYSTEM,
        messages=[{"role": "user", "content": f"""
        Assess this invoice for advance:
        Amount: ${data['amount']}
        Buyer: {data['buyer_handle']}
        Buyer credit score: {data.get('buyer_score', 500)}/850
        Seller credit score: {data['seller_score']}/850
        Collateral: ${data['collateral']}
        Deadline: {data['deadline']}
        Seller volume history: ${data.get('total_volume', 0)}

        Respond JSON: {{
          "approved": true/false,
          "advance_rate": 60-90,
          "reasoning": "one sentence",
          "risk_flags": []
        }}
        """}]
    )
    return json.loads(r.content[0].text)

async def arbitrate_dispute(invoice: dict, seller_ev: str, buyer_ev: str) -> dict:
    r = client.messages.create(
        model="claude-sonnet-4-6",
        max_tokens=600,
        system=SYSTEM,
        messages=[{"role": "user", "content": f"""
        Arbitrate this trade dispute:
        Invoice: ${invoice['amount']} | Deadline: {invoice['deadline']}
        Description: {invoice['description']}

        Seller evidence: {seller_ev}
        Buyer evidence: {buyer_ev}

        Respond JSON: {{
          "winner": "seller"/"buyer",
          "ruling": "one clear sentence",
          "confidence": 0-100
        }}
        """}]
    )
    return json.loads(r.content[0].text)

async def optimize_position(balance: float, invoices: list, contracts: list) -> dict:
    r = client.messages.create(
        model="claude-sonnet-4-6",
        max_tokens=400,
        system=SYSTEM,
        messages=[{"role": "user", "content": f"""
        Optimize this SME's financial position:
        Idle balance: ${balance}
        Active invoices: {json.dumps(invoices)}
        Supplier contracts: {json.dumps(contracts)}

        Respond JSON: {{
          "recommendations": [],
          "risks": [],
          "yield_suggestion": "sweep X to USYC / hold"
        }}
        """}]
    )
    return json.loads(r.content[0].text)
```

---

## Design Language

**Brand:** Flowra is a serious financial institution — not a crypto app, not a consumer wallet. The design reflects institutional trust with modern clarity.

- **Palette:**
  - Background: `#08090E` (near-black, cooler than pure black)
  - Surface: `#111318` (card backgrounds)
  - Border: `#1E2130` (subtle dividers)
  - Primary: `#3B6FE8` (Arc/Circle blue — institutional, not playful)
  - Success: `#16A34A` (settled, received)
  - Warning: `#CA8A04` (pending, advancing)
  - Danger: `#DC2626` (disputed, defaulted)
  - Text primary: `#F1F5F9`
  - Text secondary: `#64748B`

- **Typography:**
  - Display: Sohne or Inter (weight 600–700) for balances and headings
  - Body: Inter Regular for labels and descriptions
  - Mono: JetBrains Mono for amounts, addresses, contract IDs, timestamps

- **Signature element:** The credit score meter — a precise arc gauge (not a circle, not a bar) that fills from 300 to 850. The arc itself is the Flowra logo shape. Every screen where credit matters shows this arc in miniature.

- **Motion:** Minimal. Balance counter animates on load (count up from 0). Agent log streams in one line at a time. Status transitions use a 150ms fade. Nothing bounces.

---

## Screen Designs

**Account Tab (Main Dashboard)**
```
┌──────────────────────────────┐
│ Flowra                    🔔 │
│ Al-Rashid General Trading    │
│                              │
│ Total Balance                │
│ $24,580.00 USDC              │
│                              │
│ Available  Escrow  Earning   │
│ $18,200   $4,880   $1,500    │
│                              │
│ [↑ Send] [↓ Receive] [⇄ FX] │
│                              │
│ Recent Transactions          │
│ ──────────────────────────── │
│ ↑ Supplier payment     -$2,400│
│   Al-Hassan Textiles  Today  │
│ ↓ Invoice advance     +$8,000│
│   INV-042             Today  │
│ ↓ Client payment     +$5,000 │
│   @rahman-corp       Jul 7   │
│                              │
│ Yield: $1,500 @ 3.5% APY ✦  │
└──────────────────────────────┘
```

**Finance Tab (Invoice Advances)**
```
┌──────────────────────────────┐
│ Finance                      │
│                              │
│ Credit Score                 │
│ ╔══════════╗                 │
│ ║   742    ║  85% advance    │
│ ║  /850    ║  rate unlocked  │
│ ╚══════════╝                 │
│                              │
│ [+ New Invoice Advance]      │
│                              │
│ Active Invoices              │
│ ──────────────────────────── │
│ INV-042  $10,000  ⏳Advancing│
│ Buyer: @hassan-import        │
│ Due: Aug 1 · $8,500 advanced │
│                              │
│ INV-038  $6,500  ✅Settled   │
│ Buyer: @gulf-logistics       │
│ Settled Jul 5                │
└──────────────────────────────┘
```

**New Invoice Advance Screen**
```
┌──────────────────────────────┐
│ ← New Invoice Advance        │
│                              │
│ Buyer (handle or address)    │
│ @________________________    │
│ ✓ Hassan Import Co           │
│                              │
│ Invoice Amount               │
│ $ __________  USD ▼          │
│                              │
│ Your Collateral              │
│ $ __________  USDC           │
│ Locked until settlement      │
│                              │
│ Delivery Deadline            │
│ [Select date]                │
│                              │
│ Invoice Description          │
│ ________________________     │
│                              │
│ ─────────────────────────────│
│ Your advance rate:  85%      │
│ You receive now: $8,500      │
│ Held in escrow:  $1,300      │
│ Flowra fee (2%): $200        │
│ ─────────────────────────────│
│                              │
│ [Submit for Assessment]      │
└──────────────────────────────┘
```

**Pay Tab (Supplier Payments)**
```
┌──────────────────────────────┐
│ Payments                     │
│                              │
│ [Send Payment][New Contract] │
│                              │
│ Supplier Contracts           │
│ ──────────────────────────── │
│ Al-Hassan Textiles    Active │
│ 500 units/month @ $20        │
│ This cycle: 120/500 units    │
│ Next: auto on delivery       │
│                              │
│ Gulf Logistics        Active │
│ Per-shipment @ $150          │
│ This month: 8 shipments      │
│                              │
│ Recent Payments              │
│ ──────────────────────────── │
│ Al-Hassan  120 units  -$2,364│
│ Gulf Log   8 ships    -$1,176│
└──────────────────────────────┘
```

**New Supplier Contract Screen**
```
┌──────────────────────────────┐
│ ← New Supplier Contract      │
│                              │
│ Supplier (handle or address) │
│ @________________________    │
│                              │
│ Price per unit (USDC)        │
│ $ __________                 │
│                              │
│ Max units per cycle          │
│ __________  units            │
│                              │
│ Cycle length                 │
│ [Weekly][Monthly][Custom]    │
│                              │
│ Description                  │
│ ________________________     │
│ e.g. "500 textile units/mo"  │
│                              │
│ ─────────────────────────────│
│ Max monthly exposure: $10,000│
│ Execution fee: 0.3%          │
│ ─────────────────────────────│
│                              │
│ [Deploy Contract]            │
└──────────────────────────────┘
```

**Agent Tab**
```
┌──────────────────────────────┐
│ Flowra Agent                 │
│ ● Active  ·  3 positions     │
│                              │
│ 13:42  Assessed INV-042      │
│ Score 742 → 85% advance      │
│ $8,500 released to you       │
│                              │
│ 12:51  Executed Contract #3  │
│ 120 units confirmed via DHL  │
│ $2,364 → Al-Hassan Textiles  │
│                              │
│ 11:30  Settled INV-038       │
│ @gulf-logistics paid         │
│ $1,300 collateral returned   │
│                              │
│ Insights                     │
│ ──────────────────────────── │
│ "INV-042 deadline in 18 days │
│  Buyer @hassan-import has    │
│  paid on time 8/8 invoices." │
│                              │
│ "Idle $1,500 swept to USYC  │
│  earning 3.5% APY."          │
│                              │
│ [Trigger Manual Scan]        │
└──────────────────────────────┘
```

**Send Payment Screen**
```
┌──────────────────────────────┐
│ ← Send Payment               │
│                              │
│ To                           │
│ @________________________    │
│ ✓ Rahman Corporation         │
│                              │
│ Amount                       │
│ $ __________  USDC ▼         │
│                              │
│ They receive in              │
│ [USDC][AED][GBP][EUR][NGN]   │
│                              │
│ FX Rate (live)               │
│ 1 USDC = 3.672 AED           │
│ You pay: $500 USDC           │
│ They get: 1,836 AED          │
│ FX fee: 0.6%                 │
│                              │
│ Reference                    │
│ ________________________     │
│                              │
│ [Send Now]                   │
└──────────────────────────────┘
```

**Settings Tab**
```
┌──────────────────────────────┐
│ Settings                     │
│                              │
│ Business                     │
│ ──────────────────────────── │
│ Handle    @alrashid-trading  │
│ Wallet    0x1a2b...3c4d      │
│ Country   UAE                │
│ Currency  AED                │
│                              │
│ Account Tier                 │
│ ──────────────────────────── │
│ ● Starter (free)             │
│ [Upgrade to Growth $49/mo]   │
│                              │
│ Yield                        │
│ ──────────────────────────── │
│ Auto-sweep to USYC  [ON 🔘]  │
│ Earning 3.5% APY             │
│                              │
│ Bridge                       │
│ ──────────────────────────── │
│ [Bring USDC from other chain]│
│                              │
│ Notifications                │
│ ──────────────────────────── │
│ Payment received    [ON 🔘]  │
│ Invoice settled     [ON 🔘]  │
│ Agent actions       [OFF ○]  │
└──────────────────────────────┘
```

---

## Backend API

```python
# backend/main.py
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from routes import auth, account, invoices, contracts, payments, fx, disputes, credit, agent

app = FastAPI(title="Flowra Neobank API")
app.add_middleware(CORSMiddleware, allow_origins=["*"], allow_methods=["*"], allow_headers=["*"])

for router, prefix in [
    (auth.router, "/auth"),
    (account.router, "/account"),
    (invoices.router, "/invoices"),
    (contracts.router, "/contracts"),
    (payments.router, "/payments"),
    (fx.router, "/fx"),
    (disputes.router, "/disputes"),
    (credit.router, "/credit"),
    (agent.router, "/agent"),
]:
    app.include_router(router, prefix=prefix)
```

### Key Endpoints
```
POST /auth/register             Business name, type, country → Circle wallet created
POST /auth/login                Google OAuth via Circle

GET  /account/:address          Balance, escrow, yield, recent txns
GET  /account/:address/yield    Current USYC balance + APY

POST /invoices/create           Submit invoice for agent assessment
POST /invoices/:id/assess       Agent assesses → approves/rejects
POST /invoices/:id/advance      Release advance on-chain
POST /invoices/:id/confirm      Buyer confirms delivery
POST /invoices/:id/settle       Agent settles → release holdback
POST /invoices/:id/dispute      Raise dispute
GET  /invoices/:address         List all invoices for business

POST /contracts/deploy          Deploy supplier payment contract on-chain
POST /contracts/:id/execute     Execute payment for confirmed units
PUT  /contracts/:id/pause       Pause contract
DELETE /contracts/:id           Terminate contract
GET  /contracts/:address        List all contracts

POST /payments/send             Send USDC to handle or address
GET  /payments/:address         Transaction history

GET  /fx/rates                  Live rates: AED, GBP, EUR, NGN, INR, PHP, EGP
POST /fx/quote                  Conversion quote for amount + pair
POST /fx/convert                Execute FX conversion via StableFX

POST /disputes/:id/evidence     Submit evidence (buyer or seller)
GET  /disputes/:id/ruling       Get agent ruling

GET  /credit/:address           Credit profile + score + advance rate
GET  /credit/:address/passport  Full passport for premium users

GET  /agent/logs/:address       Agent action log
POST /agent/scan                Manual trigger agent scan cycle
```

---

## EAS Build Config

```json
{
  "build": {
    "preview": {
      "android": { "buildType": "apk" },
      "ios": { "simulator": false, "distribution": "internal" }
    },
    "production": {
      "android": { "buildType": "app-bundle" },
      "ios": { "distribution": "store" }
    }
  }
}
```

---

## Caddy Config

```caddyfile
flowra.xyz {
    root * /home/flowra/web
    file_server
    try_files {path} /index.html

    handle /api/* {
        uri strip_prefix /api
        reverse_proxy localhost:8004
    }
}
```

## pm2 Config

```javascript
module.exports = {
  apps: [{
    name: 'flowra-neobank',
    script: 'uvicorn',
    args: 'main:app --host 0.0.0.0 --port 8004',
    cwd: '/home/flowra/backend',
    interpreter: 'python3'
  }]
}
```

## Hardhat Config

```typescript
const config: HardhatUserConfig = {
  solidity: "0.8.20",
  networks: {
    arc: {
      url: process.env.ARC_RPC_URL,
      accounts: [process.env.DEPLOYER_PRIVATE_KEY!],
      chainId: /* fetch from docs.arc.io */,
    }
  }
}
```

---

## Deployment Order

```bash
# 1. Fetch Arc testnet RPC + chain ID from docs.arc.io
# 2. Fetch USDC address on Arc testnet from Circle docs
# 3. Request StableFX + USYC testnet access:
#    Email: customer-support@circle.com
#    Subject: "Circle Hackathon - USYC or StableFX testnet request"

# 4. Deploy all contracts
npx hardhat run contracts/deploy/deploy.ts --network arc
# Save addresses to .env: VAULT_ADDRESS, STREAM_ADDRESS, CREDIT_ADDRESS, ACCOUNT_ADDRESS

# 5. Start backend
cd backend
pip install fastapi uvicorn anthropic web3 apscheduler --break-system-packages
pm2 start ecosystem.config.js

# 6. Build PWA + deploy
npx expo export --platform web
rsync -av web/ root@45.77.157.120:/home/flowra/web/

# 7. Android APK
eas build --platform android --profile preview

# 8. iOS TestFlight
eas build --platform ios --profile preview
eas submit --platform ios
```

---

## Submission Checklist

- [ ] FlowraAccount.sol deployed on Arc testnet
- [ ] FlowraVault.sol deployed on Arc testnet
- [ ] FlowraStream.sol deployed on Arc testnet
- [ ] FlowraCredit.sol deployed on Arc testnet
- [ ] Circle Programmable Wallets — business onboarding working
- [ ] Invoice advance flow end-to-end working
- [ ] Supplier contract deploy + execution working
- [ ] FX conversion via StableFX working (or yfinance fallback)
- [ ] Yield sweep to USYC working (or mock fallback)
- [ ] CCTP bridge in Settings working
- [ ] Credit passport updating on settlement
- [ ] Agent tab streaming live logs
- [ ] Send payment with FX conversion working
- [ ] Receive screen + QR working
- [ ] PWA deployed at flowra.xyz
- [ ] Android APK downloadable
- [ ] iOS on TestFlight
- [ ] GitHub repo with setup docs + Circle integration docs
- [ ] Architecture diagram
- [ ] 3-minute demo video
- [ ] Circle Product Feedback doc (4 required sections)
- [ ] Circle Developer Account email ready

---

## Circle Products Checklist (tick on submission form)

- [x] USDC — primary settlement + account currency
- [x] Circle Programmable Wallets — business onboarding (no seed phrase)
- [x] Circle Gateway — treasury routing + supplier payouts
- [x] CCTP / Bridge Kit — cross-chain USDC movement
- [x] Nanopayments — per-query FX oracle data feeds
- [ ] USYC — yield on idle account balances (request access)
- [ ] StableFX — multi-currency FX settlement (request access)

---

## Demo Script (3-min video)

**0:00–0:30** — Problem: UAE SME waiting 60 days for invoice payment. Can't pay supplier in London. Bank account doesn't earn yield. SWIFT takes 3 days and costs 4%.

**0:30–1:00** — Onboarding: Google login → claim @alrashid-trading → Circle wallet created, no seed phrase, no crypto knowledge needed.

**1:00–1:40** — Invoice advance: submit $10,000 invoice → agent assesses in seconds → 85% advance ($8,500) hits account immediately → escrow bar shows holdback + collateral → delivery confirmed → agent settles automatically.

**1:40–2:10** — Supplier contract: deploy once with Al-Hassan Textiles → 500 units/month at $20 → 120 units delivered, confirmed by shipping oracle → $2,364 sent automatically → no invoice, no approval, no delay.

**2:10–2:35** — FX payment: send $500 USDC → Rahman Corp receives 1,836 AED instantly → 0.6% spread, no SWIFT, no correspondent bank.

**2:35–2:50** — Yield: idle $1,500 swept to USYC automatically → earning 3.5% APY → credit score builds with every settlement.

**2:50–3:00** — Stack: Arc for settlement · Circle Wallets · Circle Gateway · CCTP · StableFX · USYC · Nanopayments · Claude API agent.

---

## Notes for Claude Code

- Port 8004 — avoids conflict with existing Vultr processes
- Arc testnet chain ID + RPC: fetch from https://docs.arc.io BEFORE writing any config
- USDC on Arc testnet: fetch from Circle docs BEFORE writing contracts
- StableFX + USYC: if access not granted, use yfinance for FX and 3.5% mock yield — note in Circle Feedback doc
- Agent polling: APScheduler every 60 seconds, check all Pending/Advanced invoices + Active contracts
- Add manual trigger on Agent tab for demo — judges won't wait 60 seconds
- Dispute window: DISPUTE_WINDOW_SECONDS env var (72 for demo, 259200 for prod)
- Credit score starts at 500 for new businesses
- Auto-sweep to USYC: triggered when idle balance > $500 and toggle is ON in Settings
- Nanopayments: use for FX rate oracle queries — fetch implementation from Arc docs
- Never hardcode private keys — .env only
- Frontend: Expo with web support → PWA at flowra.xyz via Caddy
- Test all Circle integrations on testnet before recording demo video
- The Circle Product Feedback doc is worth writing carefully — 4 specific questions, judges read it
