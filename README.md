# QuorumCraft — Pairwise Quadratic Funding & Milestone Escrow on Gno.land

**QuorumCraft** is an original, deterministic **Pairwise-Bounded Anti-Collusion Quadratic Funding & Quorum-Gated Milestone Escrow Protocol** built natively in Gno for **Gno.land** (`onyx-1` testnet).

It pairs a reusable, zero-floating-point 128-bit integer Quadratic Funding library (`p/qfmath`) with a stateful escrow realm (`r/quorumcraft`) that locks real `ugnot`, neutralizes sybil collusion rings on-chain, enforces quorum-attested milestone payouts via `banker.SendCoins`, and renders native on-chain SVG analytics via `p/nt/svg/v0`.

---

## Live Onyx-1 Testnet Deployment

> **Status:** Both `p/qfmath` and `r/quorumcraft` are **deployed on-chain on `onyx-1`** (blocks `#1,420,219` & `#1,420,220`, `DeliverTx success=true`) and currently queued in Onyx-1's `code_submission_policy = "inert"` package approver queue (`vm/qpkgmeta_json` verified live by the companion web portal).

| Artifact | Value |
|---|---|
| Network / Chain ID | `onyx-1` (`https://rpc.onyx.testnets.gno.land:443`) |
| Live Interactive Web Portal | `https://loganz2.github.io/quorumcraft/` |
| HD Demo Video (`.mp4`, 71s) | `https://loganz2.github.io/quorumcraft/demo/quorumcraft-demo.mp4` |
| Deployer Address | `g1v4wuqfzakzpty87t0njkcjtx8yte4v5d8v69tj` |
| Pure Package (`p/qfmath`) | `gno.land/p/g1v4wuqfzakzpty87t0njkcjtx8yte4v5d8v69tj/qfmath` |
| Stateful Realm (`r/quorumcraft`) | `gno.land/r/g1v4wuqfzakzpty87t0njkcjtx8yte4v5d8v69tj/quorumcraft` |
| On-Chain `gnoweb` URL | `https://onyx.testnets.gno.land/r/g1v4wuqfzakzpty87t0njkcjtx8yte4v5d8v69tj/quorumcraft` |
| `addpkg p/qfmath` Block / Tx | `#1,420,219` · `Ooj4hMeXvecWdlOjQ8jFN014E517xNqcGaWDVnoBvz8=` (`0x3a88f884c797bde7167653a343c8c5374d78139d7bc4da9c19a583567a01bf3f`, gas `39,402,955`) |
| `addpkg r/quorumcraft` Block / Tx | `#1,420,220` · `9eU/6oj8kMGp+1Ewtpdk4K+8ndrgNvCBSAdkZWpb19w=` (`0xf5e53fea88fc90c1a9fb5130b69764e0afbc9ddae036f081480764656a5bd7dc`, gas `99,145,047`) |
| Funded Multi-Wallet Demo Accounts | 5 helper addresses (`builder_alpha`, `builder_beta`, `donor_alice`, `donor_bob`, `donor_carol`) funded 12 GNOT each on blocks `#1,420,235`–`#1,420,239`, ready to execute `CreateRound` → `FinalizeRound` → `ReleaseMilestone` immediately upon approver activation |

---

## Architecture Overview

```
quorumcraft/
├── gno/
│   ├── gnowork.toml                 # Multi-package Gno 1.8 workspace root
│   ├── p/qfmath/                    # Pure deterministic 128-bit integer QF package
│   │   ├── gnomod.toml              # gno.land/p/g1v4wuqfzakzpty87t0njkcjtx8yte4v5d8v69tj/qfmath
│   │   ├── u128.gno                 # Overflow-safe pure Gno 128-bit arithmetic & isqrt128
│   │   ├── qfmath.gno               # ISqrt64, StandardQF, PairwiseQF, Hamilton, Nakamoto, HHI
│   │   └── qfmath_test.gno          # 19 unit & property tests (0 floats, overflow & dust checks)
│   └── r/quorumcraft/               # Stateful Pairwise QF & Milestone Escrow realm
│       ├── gnomod.toml              # gno.land/r/g1v4wuqfzakzpty87t0njkcjtx8yte4v5d8v69tj/quorumcraft
│       ├── types.gno                # Round, Proposal, Milestone, Escrow ledger structs
│       ├── quorumcraft.gno          # Crossing entrypoints, banker escrow, quorum & disputes
│       ├── svgchart.gno             # On-chain SVG bar charts & milestone escrow progress bars
│       ├── render.gno               # Multi-page mux Render(path) with Markdown sanitization
│       └── quorumcraft_test.gno     # 16 end-to-end integration tests with real banker payouts
├── web/                             # Zero-build static ES module companion portal (GitHub Pages ready)
│   ├── index.html                   # 4 interactive views (Treasury, Lab, Escrow, Render/CLI)
│   ├── styles.css                   # Dark-slate studio design system (desktop + mobile)
│   ├── qfmath.js                    # Exact BigInt 1:1 port of gno/p/qfmath
│   ├── gnoRpc.js                    # Live Onyx-1 Tendermint/TM2 JSON-RPC (/status + vm/qrender)
│   └── app.js                       # Interactive SVG charts, QF lab, escrow simulator, CLI builder
└── scripts/
    └── deploy_onyx.sh               # Automated onyx-1 deployment & live demo tx runner
```

---

## 1. Pure Gno Package: `gno/p/qfmath`

Designed for reuse by any Gno.land DAO or public-goods realm with **zero floating-point operations** and **zero 64-bit intermediate overflow**:

- **`ISqrt64(n int64) int64`**: Exact Newton-method integer floor square root validated up to `math.MaxInt64` (`3037000499`).
- **`StandardQF(contributions [][]int64, matchingPool int64) []int64`**: Classic CLR Quadratic Funding $\text{score}_p = \sum_{i < j} \sqrt{c_{p,i} c_{p,j}}$ computed with $10^4$-precision rounded square roots in 128-bit integer math and **Largest-Remainder (Hamilton) Apportionment**, guaranteeing $\sum_p \text{alloc}_p = \text{matchingPool}$ (zero dust lost).
- **`PairwiseQF(contributions [][]int64, matchingPool int64, penaltyCoeff int64) []int64`**: Implements Vitalik Buterin's **Pairwise Coordination Subsidy** (2019):
  - Pairwise cross-project overlap: $O_{i,j} = \sum_{q} \sqrt{c_{q,i} \cdot c_{q,j}}$
  - Anti-collusion damping factor: $k_{i,j} = \frac{M}{M + O_{i,j}}$ (scaled to billionths in `u128`)
  - Weighted project score: $\text{score}_p = \sum_{i < j} k_{i,j} \sqrt{c_{p,i} c_{p,j}}$
  - Neutralizes sybil rings splitting a whale across wallets while preserving broad grassroots matching.
- **`CollusionDelta(standardAlloc, pairwiseAlloc []int64) []int64`**: Exact zero-sum `ugnot` delta showing subsidy reclaimed from collusive pairs and redirected to grassroots projects.
- **`NakamotoCoeff(weights []int64) int`** & **`ConcentrationBps(weights []int64) int64`** & **`TopShareBps(weights []int64) int64`**: On-chain decentralization telemetry (minimum $>50\%$ coalition size and HHI concentration in basis points `0..10000`).

---

## 2. Stateful Gno Realm: `gno/r/quorumcraft`

### Protocol Lifecycle
1. **`CreateRound` & `FundMatchingPool`**: Anyone can sponsor a `StandardQF` or `PairwiseQF` round with real `ugnot` escrowed inside the realm address, configurable penalty coefficient `M`, reviewer/donor attestation quorum (`quorumBps`), and optional permissionless close height (`durationBlocks`).
2. **`SubmitProposal`**: Builders register milestone-structured proposals defining 2–4 tranches (`"Spec & Tests:3000|Testnet Deploy:4000|Audit & Launch:3000"` strictly summing to `10000` bps).
3. **`Contribute`**: Community members donate real `ugnot`. Repeat donations from the same address merge into a single donor matrix entry to prevent split-transaction gaming; recipients are blocked from self-contributing.
4. **`FinalizeRound`**: Computes deterministic `PairwiseQF` (or `StandardQF`) allocations via `p/qfmath`, records both `StandardQFMatched` and `MatchedGrant` on-chain for audit transparency, and credits each proposal's Milestone Escrow (`DirectTotal + MatchedGrant`). Empty rounds refund the sponsor cleanly.
5. **`SubmitMilestoneProof` → `AttestMilestone` → `ReleaseMilestone`**: Recipients publish deliverable proof URI + commit hash; round sponsors, authorized reviewers (`AddReviewer`), and direct proposal contributors attest approval. Once approvals reach `ceil(eligible * quorumBps / 10000)`, anyone can trigger `ReleaseMilestone`, atomically sending exact tranche `ugnot` via `banker.SendCoins` (with final-tranche dust sweep so zero `ugnot` is ever trapped).
6. **`DisputeMilestone` → `ResolveDispute`**: Eligible attestors can halt a disputed tranche before release; the sponsor resolves either by releasing to the builder or slashing/refunding the tranche back to the sponsor.

### Security & Hygiene
- **Direct EOA Coin Guard**: All payable entrypoints check `cur.Previous().IsUserCall()`, reject non-`ugnot` coins, and assert real realm bank balance `>= totalEscrowed + amt` (preventing ephemeral `maketx run` or cross-realm `OriginSend` phishing).
- **Checks-Effects-Interactions**: Ledger balances (`totalEscrowed`, `totalReleased`, `totalRefunded`, milestone status) mutate strictly before `banker.SendCoins`.
- **Markdown Injection Hardening**: Every user-controlled field rendered on `gnoweb` is sanitized through `gno.land/p/nt/markdown/sanitize/v0` (`InlineText`, `TableCell`, `Block`, `URL`).
- **Native On-Chain SVG Charts**: Uses `gno.land/p/nt/svg/v0` and `gno.land/p/nt/mux/v0` across routes `""`, `"round/{id}"`, `"proposal/{roundId}/{propId}"`, and `"docs"`.

---

## 3. Companion Web Portal (`web/` & GitHub Pages)

Live Demo: **`https://loganz2.github.io/quorumcraft/`**

Zero-build static ES modules designed in a Swiss institutional editorial ledger aesthetic (warm archival paper, crisp 1px architectural grid, Gnoscan-style tabular precision figures, zero external JS dependencies):
- **Live Onyx-1 RPC Status, `vm/qpkgmeta_json` & `vm/qrender` (`web/gnoRpc.js`)**: Connects live to `https://rpc.onyx.testnets.gno.land:443` with verified on-chain package receipts (`#1,420,219` & `#1,420,220`) and exact local realm mirror fallback while in Onyx-1's `inert` approver queue.
- **Ledger & Rounds Overview**: Live KPI strip, round switcher, Economist/FT-grade SVG Direct-vs-Matched allocation chart with Standard CLR QF baseline markers, and anti-collusion audit table.
- **Pairwise-QF Anti-Collusion Lab**: Real-time `BigInt` 1:1 mirror of `gno/p/qfmath` with sliders and scenarios demonstrating sybil ring neutralization.
- **Milestone Escrow Inspector**: Interactive 5-stage quorum stepper with live deliverable proof submission, attestation voting, atomic `banker.SendCoins` release, and sponsor dispute slashing.
- **On-Chain `Render()` Explorer & `gnokey` CLI Builder**: Live `vm/qrender` preview plus one-click copyable `gnokey maketx call` commands for all 11 crossing realm functions.

![QuorumCraft Treasury Ledger](docs/screenshots/01-ledger.png)
![QuorumCraft Pairwise-QF Anti-Collusion Lab](docs/screenshots/03-collusion-lab.png)
![QuorumCraft Milestone Escrow Simulator](docs/screenshots/04-milestone-escrow.png)

---

## Local Testing & Verification

```bash
# Run all 35 GnoVM unit & integration tests (19 in p/qfmath + 16 in r/quorumcraft)
cd gno
gno test -v -root-dir /path/to/gno-src ./...

# Static lint check across all packages
gno lint -root-dir /path/to/gno-src ./...

# Serve companion web portal locally
python3 -m http.server 8080 -d ../web
```
