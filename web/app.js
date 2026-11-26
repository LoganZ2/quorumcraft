import {
  standardQF,
  pairwiseQF,
  collusionDelta,
  nakamotoCoeff,
  concentrationBps,
  topShareBps,
  formatGnot,
  formatUgnot,
  formatBps,
} from "./qfmath.js";
import {
  ONYX_RPC_URL,
  ONYX_CHAIN_ID,
  DEPLOYER_ADDR,
  QFMATH_PKG,
  REALM_PKG,
  DEPLOYED_TXS,
  fetchChainStatus,
  queryPackageMeta,
  queryRealmRender,
} from "./gnoRpc.js";

// Deterministic seed dataset mirroring the on-chain realm schema (exact ugnot integer math).
function createInitialRounds() {
  return [
    {
      id: 1,
      name: "Onyx Public Goods Round #1",
      description:
        "Pairwise-bounded quadratic funding round supporting core Gno.land developer tooling, indexers, and security libraries with milestone-gated escrow.",
      mode: "PairwiseQF",
      penaltyCoeff: 250_000n,
      quorumBps: 5000,
      status: "FINALIZED",
      sponsor: DEPLOYER_ADDR,
      matchingPool: 12_000_000n,
      reviewers: 2,
      donors: [
        "g1sybil01alpha9k2x4m",
        "g1sybil02beta7q8n3p",
        "g1dev01grassroots0a",
        "g1dev02grassroots0b",
        "g1dev03grassroots0c",
        "g1dev04grassroots0d",
        "g1dev05grassroots0e",
        "g1dev06grassroots0f",
        "g1dev07grassroots0g",
        "g1dev08grassroots0h",
        "g1dev09grassroots0i",
        "g1dev10grassroots0j",
        "g1whale99solo00000z",
      ],
      proposals: [
        {
          id: 1,
          title: "Sybil Ring Target Alpha",
          recipient: "g1h2ljh0dtdklysml3msjswxdpjwckazq4ywd5lq",
          repoURL: "https://github.com/LoganZ2/quorumcraft",
          summary: "Funded primarily by two high-overlap wallets co-donating heavily across multiple targets to verify PairwiseQF anti-collusion damping.",
          contribs: [650_000, 650_000, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
          milestones: [
            { title: "Spec & Wireframes", bps: 4000, status: "DISPUTED", approvals: 0, proofURI: "https://github.com/LoganZ2/quorumcraft/pull/1", commitHash: "sha256:0000badc0de", disputeReason: "Submitted repository lacks unit tests and gnomod.toml" },
            { title: "Testnet Release", bps: 6000, status: "PENDING", approvals: 0, proofURI: "", commitHash: "", disputeReason: "" },
          ],
        },
        {
          id: 2,
          title: "Whale-Backed RPC Relay",
          recipient: "g1qmdsswjjea965r88y70ledq43mkuzqels8gx8h",
          repoURL: "https://github.com/LoganZ2/quorumcraft",
          summary: "High-throughput RPC caching proxy funded by one large donor alongside 2 co-donating wallets.",
          contribs: [400_000, 400_000, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1_500_000],
          milestones: [
            { title: "Core Cache Engine", bps: 5000, status: "RELEASED", approvals: 3, proofURI: "https://github.com/LoganZ2/quorumcraft/releases/v0.1", commitHash: "sha256:8f41c2e9a1" },
            { title: "Onyx Cluster HA", bps: 5000, status: "SUBMITTED", approvals: 1, proofURI: "https://github.com/LoganZ2/quorumcraft/releases/v0.2", commitHash: "sha256:3b92d10f7c" },
          ],
        },
        {
          id: 3,
          title: "Open Gno State Inspector",
          recipient: "g1uj2gepzrdzaktexmp87mzefgy3rvm2hfd3c7us",
          repoURL: "https://github.com/LoganZ2/quorumcraft",
          summary: "Real-time AVL tree and realm storage visualizer backed by 10 independent Gno developers contributing small grassroots amounts.",
          contribs: [0, 0, 140_000, 120_000, 150_000, 110_000, 130_000, 100_000, 125_000, 145_000, 115_000, 135_000, 0],
          milestones: [
            { title: "AVL Parser & Unit Tests", bps: 3000, status: "RELEASED", approvals: 6, proofURI: "https://github.com/LoganZ2/quorumcraft/releases/v1.0", commitHash: "sha256:9a2e41f8c3" },
            { title: "Onyx-1 Testnet Deploy", bps: 4000, status: "SUBMITTED", approvals: 4, proofURI: "https://github.com/LoganZ2/quorumcraft/releases/v1.1", commitHash: "sha256:c41d08e2ab" },
            { title: "Security Audit & Docs", bps: 3000, status: "PENDING", approvals: 0, proofURI: "", commitHash: "" },
          ],
        },
        {
          id: 4,
          title: "Gno Contract Fuzz Harness",
          recipient: "g130rhnk4c0ggvmup7j4fk56yqzarjn5r2fah92y",
          repoURL: "https://github.com/LoganZ2/quorumcraft",
          summary: "Property-based invariant fuzzer for Gno realms and banker transfers, backed by 6 organic builders.",
          contribs: [0, 0, 90_000, 80_000, 0, 100_000, 0, 95_000, 85_000, 0, 110_000, 0, 0],
          milestones: [
            { title: "Generator Core", bps: 3500, status: "RELEASED", approvals: 4, proofURI: "https://github.com/LoganZ2/quorumcraft/releases/v0.5", commitHash: "sha256:51e0ab92ff" },
            { title: "Banker Invariant Suite", bps: 3500, status: "PENDING", approvals: 0, proofURI: "", commitHash: "" },
            { title: "CI GitHub Action", bps: 3000, status: "PENDING", approvals: 0, proofURI: "", commitHash: "" },
          ],
        },
      ],
    },
    {
      id: 2,
      name: "Gnome Tavern Builder Micro-Grants",
      description:
        "Active open round testing Standard CLR QF amplification for lightweight Gno realms, Render() SVG packages, and CLI tutorials.",
      mode: "StandardQF",
      penaltyCoeff: 300_000n,
      quorumBps: 5000,
      status: "OPEN",
      sponsor: DEPLOYER_ADDR,
      matchingPool: 6_500_000n,
      reviewers: 2,
      donors: [
        "g1tavern01backeraaa",
        "g1tavern02backerbbb",
        "g1tavern03backerccc",
        "g1tavern04backerddd",
        "g1tavern05backereee",
        "g1tavern06backerfff",
        "g1tavern07whale9999",
      ],
      proposals: [
        {
          id: 1,
          title: "SVG Sparkline Library",
          recipient: "g1uj2gepzrdzaktexmp87mzefgy3rvm2hfd3c7us",
          repoURL: "https://github.com/LoganZ2/quorumcraft",
          summary: "Zero-dependency on-chain SVG chart primitives built on p/nt/svg/v0 for gnoweb realms.",
          contribs: [120_000, 100_000, 150_000, 110_000, 90_000, 130_000, 0],
          milestones: [
            { title: "Core Chart Primitives", bps: 5000, status: "PENDING", approvals: 0, proofURI: "", commitHash: "" },
            { title: "Demo Realm & Tests", bps: 5000, status: "PENDING", approvals: 0, proofURI: "", commitHash: "" },
          ],
        },
        {
          id: 2,
          title: "Solo Whale Treasury Bot",
          recipient: "g1g8y9s9qj3u5g3x0rl27ag4u9lz0slp62m365k3",
          repoURL: "https://github.com/LoganZ2/quorumcraft",
          summary: "Automated watcher backed by a single large sponsor (shows zero CLR cross-term amplification).",
          contribs: [0, 0, 0, 0, 0, 0, 900_000],
          milestones: [
            { title: "Bot Core", bps: 5000, status: "PENDING", approvals: 0, proofURI: "", commitHash: "" },
            { title: "Deployment", bps: 5000, status: "PENDING", approvals: 0, proofURI: "", commitHash: "" },
          ],
        },
      ],
    },
  ];
}

const state = {
  activeTab: "overview",
  rounds: createInitialRounds(),
  selectedRoundId: 1,
  showStandardOverlay: true,
  escrowRoundId: 1,
  escrowPropId: 3,
  renderRoute: "",
  rpcStatus: { connected: false, chainId: ONYX_CHAIN_ID, latestBlockHeight: 0 },
  pkgMeta: {
    qfmath: { status: "inert", height: DEPLOYED_TXS.qfmath.height },
    realm: { status: "inert", height: DEPLOYED_TXS.realm.height },
  },
  liveRenderResult: null,
  lab: {
    poolGnot: 10,
    penaltyM: 0.25,
    whaleGnot: 1.5,
    sybilPerWallet: 0.75,
    sybilProjects: 2,
    grassCount: 10,
    grassEach: 0.12,
  },
};

function showToast(msg) {
  const el = document.getElementById("toast");
  el.textContent = msg;
  el.classList.add("show");
  clearTimeout(showToast._t);
  showToast._t = setTimeout(() => el.classList.remove("show"), 2600);
}

function escapeHtml(s) {
  return String(s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

// Gnoscan-inspired precision numeral formatting: strong integer + muted smaller decimals
function formatGnotRich(ugnot, showSign = false) {
  const neg = ugnot < 0n;
  const abs = neg ? -ugnot : ugnot;
  const whole = abs / 1_000_000n;
  const frac = ((abs % 1_000_000n) / 10_000n).toString().padStart(2, "0");
  const sign = neg ? "−" : showSign && ugnot > 0n ? "+" : "";
  return `<span class="num-rich">${sign}${whole.toLocaleString("en-US")}<span class="frac">.${frac}</span><span class="unit">GNOT</span></span>`;
}

function analyzeRound(round) {
  const matrix = round.proposals.map((p) => p.contribs);
  const stdAlloc = standardQF(matrix, round.matchingPool);
  const pwAlloc = pairwiseQF(matrix, round.matchingPool, round.penaltyCoeff);
  const activeAlloc = round.mode === "PairwiseQF" ? pwAlloc : stdAlloc;
  const deltas = collusionDelta(stdAlloc, pwAlloc);

  const donorTotals = new Array(round.donors.length).fill(0n);
  let directTotal = 0n;
  for (const p of round.proposals) {
    for (let d = 0; d < p.contribs.length; d++) {
      const c = BigInt(p.contribs[d] || 0);
      donorTotals[d] += c;
      directTotal += c;
    }
  }

  let releasedTotal = 0n;
  let refundedTotal = 0n;
  const proposals = round.proposals.map((p, idx) => {
    const direct = p.contribs.reduce((acc, v) => acc + BigInt(v || 0), 0n);
    const matched = activeAlloc[idx];
    const totalGrant = direct + matched;
    const donorCount = p.contribs.filter((v) => v > 0).length;
    const eligibleAttestors = round.reviewers + donorCount;
    const reqQuorum = Math.max(1, Math.ceil((eligibleAttestors * round.quorumBps) / 10_000));

    let allocatedTranches = 0n;
    const tranches = p.milestones.map((m, mIdx) => {
      const amt =
        mIdx === p.milestones.length - 1
          ? totalGrant - allocatedTranches
          : (totalGrant * BigInt(m.bps)) / 10_000n;
      if (mIdx < p.milestones.length - 1) allocatedTranches += amt;
      if (m.status === "RELEASED") releasedTotal += amt;
      if (m.status === "REFUNDED") refundedTotal += amt;
      return amt;
    });

    return {
      ...p,
      direct,
      stdMatched: stdAlloc[idx],
      pwMatched: pwAlloc[idx],
      matched,
      delta: deltas[idx],
      totalGrant,
      donorCount,
      eligibleAttestors,
      reqQuorum,
      tranches,
    };
  });

  const activeEscrowed = round.matchingPool + directTotal - releasedTotal - refundedTotal;
  return {
    round,
    proposals,
    directTotal,
    releasedTotal,
    refundedTotal,
    activeEscrowed,
    nakamoto: nakamotoCoeff(donorTotals),
    hhiBps: concentrationBps(donorTotals),
    topShare: topShareBps(donorTotals),
  };
}

// ============================================================
// PRINT-EDITORIAL SVG CHARTS (FT / Economist / Swiss Ledger Style)
// ============================================================

function buildOverviewChartSVG(analysis, showStandardOverlay) {
  const { round, proposals } = analysis;
  const width = 940;
  const rowH = 60;
  const topAxisY = 48;
  const headerH = 64;
  const footerH = 30;
  const barX = 254;
  const maxBarW = 484;
  const valX = 758;

  let maxVal = 1_000_000n;
  for (const p of proposals) {
    const a = p.direct + p.matched;
    const b = p.direct + p.stdMatched;
    if (a > maxVal) maxVal = a;
    if (b > maxVal) maxVal = b;
  }
  // Round axis ceiling cleanly to a multiple of 4 GNOT so 0/25%/50%/75%/100% ticks are exact integers
  const rawCeil = Math.max(4, Math.ceil(Number(maxVal) / 1_000_000));
  const maxGnotCeil = Math.ceil(rawCeil / 4) * 4;
  const axisMaxUgnot = BigInt(maxGnotCeil) * 1_000_000n;

  const height = headerH + proposals.length * rowH + footerH;
  const ticks = [0, 0.25, 0.5, 0.75, 1];
  const gridSvg = ticks
    .map((t) => {
      const gx = barX + Math.round(maxBarW * t);
      const label = Math.round(maxGnotCeil * t).toString();
      return `
        <line x1="${gx}" y1="${topAxisY + 6}" x2="${gx}" y2="${headerH + proposals.length * rowH}" stroke="#ECE9E2" stroke-width="1" ${t === 0 ? "" : 'stroke-dasharray="2 3"'} />
        <text x="${gx}" y="${topAxisY}" text-anchor="${t === 0 ? "start" : t === 1 ? "end" : "middle"}" fill="#88847B" font-size="10.5" font-family="'IBM Plex Mono', monospace">${label}${t === 1 ? " GNOT" : ""}</text>
      `;
    })
    .join("");

  const rowsSvg = proposals
    .map((p, i) => {
      const y = headerH + i * rowH;
      const directW = p.direct > 0n ? Math.max(3, Number((p.direct * BigInt(maxBarW)) / axisMaxUgnot)) : 0;
      const matchW = p.matched > 0n ? Math.max(3, Number((p.matched * BigInt(maxBarW)) / axisMaxUgnot)) : 0;
      const stdX = barX + Number(((p.direct + p.stdMatched) * BigInt(maxBarW)) / axisMaxUgnot);
      const deltaStr = p.delta === 0n ? "0.00 GNOT" : `${p.delta > 0n ? "+" : ""}${formatGnot(p.delta)}`;
      const deltaFill = p.delta > 0n ? "#165B49" : p.delta < 0n ? "#B53928" : "#88847B";

      return `
        <line x1="12" y1="${y + rowH}" x2="${width - 12}" y2="${y + rowH}" stroke="#EFECE5" stroke-width="1" />
        <text x="14" y="${y + 25}" fill="#141413" font-size="13" font-weight="500" font-family="'IBM Plex Sans', sans-serif">${p.id}. ${escapeHtml(p.title.slice(0, 26))}</text>
        <text x="14" y="${y + 43}" fill="#88847B" font-size="11" font-family="'IBM Plex Mono', monospace">${p.donorCount} donors · ${formatGnot(p.direct)} direct</text>

        <rect x="${barX}" y="${y + 18}" width="${maxBarW}" height="22" rx="1.5" fill="#F7F6F2" />
        ${directW > 0 ? `<rect x="${barX}" y="${y + 18}" width="${directW}" height="22" rx="1" fill="#242320" />` : ""}
        ${matchW > 0 ? `<rect x="${barX + directW}" y="${y + 18}" width="${matchW}" height="22" rx="1" fill="#165B49" />` : ""}
        ${
          showStandardOverlay && round.mode === "PairwiseQF"
            ? `<line x1="${stdX}" y1="${y + 12}" x2="${stdX}" y2="${y + 46}" stroke="#B53928" stroke-width="1.5" stroke-dasharray="2.5 2" />
               <polygon points="${stdX},${y + 9} ${stdX + 4},${y + 13} ${stdX},${y + 17} ${stdX - 4},${y + 13}" fill="#B53928" />`
            : ""
        }

        <text x="${valX}" y="${y + 26}" fill="#141413" font-size="13" font-weight="600" font-family="'IBM Plex Mono', monospace">${formatGnot(p.totalGrant)}</text>
        <text x="${valX}" y="${y + 43}" fill="${deltaFill}" font-size="11" font-family="'IBM Plex Mono', monospace">${round.mode === "PairwiseQF" ? `Δ ${deltaStr}` : `+${formatGnot(p.matched)} CLR`}</text>
      `;
    })
    .join("");

  return `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" role="img" aria-label="Direct versus Quadratic Funding Matched Grants">
      <rect x="0" y="0" width="${width}" height="${height}" fill="#FFFFFF" />
      <rect x="14" y="12" width="10" height="10" rx="1" fill="#242320" />
      <text x="30" y="21" fill="#53514A" font-size="11.5" font-family="'IBM Plex Sans', sans-serif">Direct Contributions</text>
      <rect x="166" y="12" width="10" height="10" rx="1" fill="#165B49" />
      <text x="182" y="21" fill="#53514A" font-size="11.5" font-family="'IBM Plex Sans', sans-serif">${round.mode} Matched Grant</text>
      ${
        showStandardOverlay && round.mode === "PairwiseQF"
          ? `<line x1="364" y1="11" x2="364" y2="23" stroke="#B53928" stroke-width="1.75" stroke-dasharray="2.5 2" />
             <text x="374" y="21" fill="#B53928" font-size="11.5" font-family="'IBM Plex Sans', sans-serif">Standard CLR Baseline</text>`
          : ""
      }
      ${gridSvg}
      ${rowsSvg}
      <text x="14" y="${height - 8}" fill="#88847B" font-size="10.5" font-family="'IBM Plex Mono', monospace">Exact BigInt mirror of p/qfmath · Matching Pool ${formatGnot(round.matchingPool)} · Damping M = ${formatGnot(round.penaltyCoeff)}</text>
    </svg>
  `;
}

function buildLabComparisonSVG(cohorts, stdAlloc, pwAlloc) {
  const width = 820;
  const rowH = 82;
  const headerH = 44;
  const barX = 248;
  const maxBarW = 390;
  const valX = 656;

  let maxVal = 1_000_000n;
  for (let i = 0; i < cohorts.length; i++) {
    if (stdAlloc[i] > maxVal) maxVal = stdAlloc[i];
    if (pwAlloc[i] > maxVal) maxVal = pwAlloc[i];
  }
  const height = headerH + cohorts.length * rowH + 10;

  const rows = cohorts
    .map((c, i) => {
      const y = headerH + i * rowH;
      const stdW = stdAlloc[i] > 0n ? Math.max(3, Number((stdAlloc[i] * BigInt(maxBarW)) / maxVal)) : 0;
      const pwW = pwAlloc[i] > 0n ? Math.max(3, Number((pwAlloc[i] * BigInt(maxBarW)) / maxVal)) : 0;
      const delta = pwAlloc[i] - stdAlloc[i];
      const deltaFill = delta > 0n ? "#165B49" : delta < 0n ? "#B53928" : "#88847B";

      return `
        <line x1="12" y1="${y + rowH}" x2="${width - 12}" y2="${y + rowH}" stroke="#EFECE5" stroke-width="1" />
        <text x="14" y="${y + 32}" fill="#141413" font-size="13" font-weight="500" font-family="'IBM Plex Sans', sans-serif">${escapeHtml(c.name)}</text>
        <text x="14" y="${y + 51}" fill="#88847B" font-size="11" font-family="'IBM Plex Mono', monospace">${escapeHtml(c.meta)}</text>

        <rect x="${barX}" y="${y + 18}" width="${maxBarW}" height="17" rx="1" fill="#F7F6F2" />
        ${stdW > 0 ? `<rect x="${barX}" y="${y + 18}" width="${stdW}" height="17" rx="1" fill="#B8B4AA" />` : ""}
        <text x="${valX}" y="${y + 31}" fill="#53514A" font-size="11.5" font-family="'IBM Plex Mono', monospace">Std  ${formatGnot(stdAlloc[i])}</text>

        <rect x="${barX}" y="${y + 42}" width="${maxBarW}" height="17" rx="1" fill="#F7F6F2" />
        ${pwW > 0 ? `<rect x="${barX}" y="${y + 42}" width="${pwW}" height="17" rx="1" fill="${c.barColor}" />` : ""}
        <text x="${valX}" y="${y + 55}" fill="${deltaFill}" font-size="11.5" font-weight="600" font-family="'IBM Plex Mono', monospace">PW   ${formatGnot(pwAlloc[i])}</text>
      `;
    })
    .join("");

  return `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" role="img" aria-label="Standard QF versus Pairwise QF Comparison">
      <rect x="0" y="0" width="${width}" height="${height}" fill="#FFFFFF" />
      <rect x="14" y="12" width="10" height="10" rx="1" fill="#B8B4AA" />
      <text x="30" y="21" fill="#53514A" font-size="11.5" font-family="'IBM Plex Sans', sans-serif">Standard CLR QF (Baseline)</text>
      <rect x="214" y="12" width="10" height="10" rx="1" fill="#165B49" />
      <text x="230" y="21" fill="#53514A" font-size="11.5" font-family="'IBM Plex Sans', sans-serif">Pairwise-Bounded QF (Grassroots Gain)</text>
      <rect x="478" y="12" width="10" height="10" rx="1" fill="#B53928" />
      <text x="494" y="21" fill="#53514A" font-size="11.5" font-family="'IBM Plex Sans', sans-serif">Sybil Penalty</text>
      ${rows}
    </svg>
  `;
}

function buildEscrowSVG(proposal, round) {
  const width = 940;
  const height = 108;
  const barX = 14;
  const barY = 40;
  const barW = 912;
  const barH = 28;

  let curX = barX;
  const segs = proposal.milestones
    .map((m, idx) => {
      let segW = Math.floor((m.bps * barW) / 10_000);
      if (idx === proposal.milestones.length - 1) segW = barX + barW - curX;
      const drawW = idx < proposal.milestones.length - 1 ? Math.max(4, segW - 2) : segW;
      const fills = {
        RELEASED: "#165B49",
        SUBMITTED: "#B47B15",
        DISPUTED: "#B53928",
        REFUNDED: "#4B5563",
        PENDING: "#E2DFD7",
      };
      const textFills = {
        PENDING: "#53514A",
      };
      const fill = fills[m.status] || "#E2DFD7";
      const tFill = textFills[m.status] || "#FFFFFF";
      const x = curX;
      curX += segW;
      return `
        <rect x="${x}" y="${barY}" width="${drawW}" height="${barH}" rx="1.5" fill="${fill}" />
        ${
          drawW >= 88
            ? `<text x="${x + 10}" y="${barY + 18}" fill="${tFill}" font-size="11" font-weight="500" font-family="'IBM Plex Mono', monospace">M${idx + 1} · ${m.bps / 100}% ${m.status}</text>`
            : ""
        }
      `;
    })
    .join("");

  return `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" role="img" aria-label="Milestone Escrow Tranche Bar">
      <rect x="0" y="0" width="${width}" height="${height}" fill="#FFFFFF" />
      <text x="14" y="24" fill="#141413" font-size="13.5" font-weight="500" font-family="'IBM Plex Sans', sans-serif">${escapeHtml(proposal.title)} — ${formatGnot(proposal.totalGrant)} Escrowed</text>
      <text x="${width - 14}" y="24" text-anchor="end" fill="#53514A" font-size="11.5" font-family="'IBM Plex Mono', monospace">Quorum ${proposal.reqQuorum} of ${proposal.eligibleAttestors} eligible (${formatBps(round.quorumBps)})</text>
      ${segs}
      <rect x="14" y="84" width="9" height="9" rx="1" fill="#165B49" /><text x="29" y="92" fill="#53514A" font-size="11" font-family="'IBM Plex Sans', sans-serif">Released</text>
      <rect x="104" y="84" width="9" height="9" rx="1" fill="#B47B15" /><text x="119" y="92" fill="#53514A" font-size="11" font-family="'IBM Plex Sans', sans-serif">Proof Submitted</text>
      <rect x="234" y="84" width="9" height="9" rx="1" fill="#E2DFD7" /><text x="249" y="92" fill="#53514A" font-size="11" font-family="'IBM Plex Sans', sans-serif">Pending</text>
      <rect x="318" y="84" width="9" height="9" rx="1" fill="#B53928" /><text x="333" y="92" fill="#53514A" font-size="11" font-family="'IBM Plex Sans', sans-serif">Disputed</text>
      <rect x="408" y="84" width="9" height="9" rx="1" fill="#4B5563" /><text x="423" y="92" fill="#53514A" font-size="11" font-family="'IBM Plex Sans', sans-serif">Refunded</text>
    </svg>
  `;
}

// ============================================================
// RENDER VIEW 1: LEDGER & ROUNDS
// ============================================================

function renderOverview() {
  const analyses = state.rounds.map(analyzeRound);
  const totalEscrowed = analyses.reduce((s, a) => s + a.activeEscrowed, 0n);
  const totalMatching = analyses.reduce((s, a) => s + a.round.matchingPool, 0n);
  const totalReleased = analyses.reduce((s, a) => s + a.releasedTotal, 0n);
  const openCount = state.rounds.filter((r) => r.status === "OPEN").length;

  const selectedAnalysis =
    analyses.find((a) => a.round.id === state.selectedRoundId) || analyses[0];

  document.getElementById("overview-kpis").innerHTML = `
    <div class="metric-cell">
      <div class="metric-label mono">Active Escrowed Vault</div>
      <div class="metric-value pine mono">${formatGnotRich(totalEscrowed)}</div>
      <div class="metric-sub mono">${formatUgnot(totalEscrowed)} locked in realm</div>
    </div>
    <div class="metric-cell">
      <div class="metric-label mono">Total Matching Pools</div>
      <div class="metric-value mono">${formatGnotRich(totalMatching)}</div>
      <div class="metric-sub">Zero-dust Hamilton apportionment</div>
    </div>
    <div class="metric-cell">
      <div class="metric-label mono">Milestones Disbursed</div>
      <div class="metric-value mono">${formatGnotRich(totalReleased)}</div>
      <div class="metric-sub">${openCount} open · ${state.rounds.length - openCount} finalized rounds</div>
    </div>
    <div class="metric-cell">
      <div class="metric-label mono">Round 0${selectedAnalysis.round.id} Decentralization</div>
      <div class="metric-value mono">N = ${selectedAnalysis.nakamoto}</div>
      <div class="metric-sub mono">HHI ${selectedAnalysis.hhiBps} bps · Top-1 ${formatBps(selectedAnalysis.topShare)}</div>
    </div>
  `;

  document.getElementById("round-selector").innerHTML = analyses
    .map(({ round, directTotal, nakamoto }) => {
      const selected = round.id === selectedAnalysis.round.id;
      const isOpen = round.status === "OPEN";
      return `
        <button class="round-tab ${selected ? "selected" : ""}" data-select-round="${round.id}" type="button" role="tab" aria-selected="${selected}">
          <div class="round-tab-top">
            <h3 class="round-tab-title"><span class="round-tab-num mono">0${round.id}</span>${escapeHtml(round.name)}</h3>
            <span class="round-status-txt mono ${isOpen ? "is-open" : ""}">${round.mode} · ${round.status}</span>
          </div>
          <p class="round-tab-desc">${escapeHtml(round.description)}</p>
          <div class="round-tab-meta mono">
            <span>Pool <strong>${formatGnot(round.matchingPool)}</strong></span>
            <span>Direct <strong>${formatGnot(directTotal)}</strong></span>
            <span>${round.proposals.length} proposals · N=${nakamoto}</span>
          </div>
        </button>
      `;
    })
    .join("");

  document.getElementById("chart-round-title").textContent =
    `Round 0${selectedAnalysis.round.id} — Direct vs ${selectedAnalysis.round.mode} Matched Grants`;
  document.getElementById("chart-round-subtitle").textContent =
    selectedAnalysis.round.mode === "PairwiseQF"
      ? `Penalty coefficient M = ${formatGnot(selectedAnalysis.round.penaltyCoeff)}. Vermilion diamond marks the Standard CLR QF baseline.`
      : `Classic CLR Quadratic Funding amplification. Single-donor whale receives zero cross-term matching.`;

  document.getElementById("overview-qf-chart").innerHTML = buildOverviewChartSVG(
    selectedAnalysis,
    state.showStandardOverlay
  );

  document.getElementById("round-telemetry-badges").innerHTML = `
    <span>Nakamoto ${selectedAnalysis.nakamoto}</span>
    <span>HHI ${selectedAnalysis.hhiBps} bps</span>
    <span>Quorum ${formatBps(selectedAnalysis.round.quorumBps)}</span>
  `;

  document.getElementById("overview-proposal-rows").innerHTML = selectedAnalysis.proposals
    .map((p) => {
      const deltaClass = p.delta > 0n ? "delta-pos" : p.delta < 0n ? "delta-neg" : "";
      const releasedCount = p.milestones.filter((m) => m.status === "RELEASED").length;
      return `
        <tr>
          <td>
            <div class="prop-title">${p.id}. ${escapeHtml(p.title)}</div>
            <div class="prop-addr mono">${p.recipient.slice(0, 12)}…${p.recipient.slice(-6)}</div>
          </td>
          <td class="num mono">${p.donorCount}</td>
          <td class="num mono">${formatGnotRich(p.direct)}</td>
          <td class="num mono" style="color:var(--ink-secondary);">${formatGnotRich(p.stdMatched)}</td>
          <td class="num mono" style="color:var(--pine);font-weight:500;">${formatGnotRich(p.pwMatched)}</td>
          <td class="num mono ${deltaClass}">${formatGnotRich(p.delta, true)}</td>
          <td class="num mono" style="font-weight:600;">${formatGnotRich(p.totalGrant)}</td>
          <td class="num">
            <button class="link-action" data-inspect-escrow="${selectedAnalysis.round.id}:${p.id}" type="button">
              ${releasedCount}/${p.milestones.length} tranches →
            </button>
          </td>
        </tr>
      `;
    })
    .join("");
}

// ============================================================
// RENDER VIEW 2: COLLUSION LAB
// ============================================================

function renderLab() {
  const { poolGnot, penaltyM, whaleGnot, sybilPerWallet, sybilProjects, grassCount, grassEach } = state.lab;
  const poolUgnot = BigInt(Math.round(poolGnot * 1_000_000));
  const mUgnot = BigInt(Math.max(10_000, Math.round(penaltyM * 1_000_000)));
  const whaleUgnot = Math.round(whaleGnot * 1_000_000);
  const sybilUgnot = Math.round(sybilPerWallet * 1_000_000);
  const grassUgnot = Math.round(grassEach * 1_000_000);

  document.getElementById("val-pool").textContent = `${poolGnot.toFixed(2)} GNOT`;
  document.getElementById("val-m").textContent = `${penaltyM.toFixed(2)} GNOT`;
  document.getElementById("val-whale").textContent = `${whaleGnot.toFixed(2)} GNOT`;
  document.getElementById("val-sybil").textContent = `${sybilPerWallet.toFixed(2)} GNOT × 2`;
  document.getElementById("val-sybil-projects").textContent = `${sybilProjects} project${sybilProjects > 1 ? "s" : ""}`;
  document.getElementById("val-grass-count").textContent = `${grassCount} donors`;
  document.getElementById("val-grass-amt").textContent = `${grassEach.toFixed(2)} GNOT`;

  const totalDonors = 3 + grassCount;
  const makeRow = () => new Array(totalDonors).fill(0);
  const rowWhale = makeRow();
  rowWhale[0] = whaleUgnot;

  const sybilRows = [];
  for (let k = 0; k < sybilProjects; k++) {
    const r = makeRow();
    r[1] = sybilUgnot;
    r[2] = sybilUgnot;
    sybilRows.push(r);
  }

  const rowGrass = makeRow();
  for (let d = 0; d < grassCount; d++) rowGrass[3 + d] = grassUgnot;

  const matrix = [rowWhale, ...sybilRows, rowGrass];
  const stdAll = standardQF(matrix, poolUgnot);
  const pwAllExact = pairwiseQF(matrix, poolUgnot, mUgnot);

  const stdWhale = stdAll[0];
  const pwWhale = pwAllExact[0];
  let stdSybil = 0n;
  let pwSybil = 0n;
  for (let k = 0; k < sybilProjects; k++) {
    stdSybil += stdAll[1 + k];
    pwSybil += pwAllExact[1 + k];
  }
  const stdGrass = stdAll[1 + sybilProjects];
  const pwGrass = pwAllExact[1 + sybilProjects];

  const directWhale = BigInt(whaleUgnot);
  const directSybil = BigInt(sybilUgnot * 2 * sybilProjects);
  const directGrass = BigInt(grassUgnot * grassCount);

  const sybilOverlap = sybilPerWallet * sybilProjects;
  const kSybil = penaltyM / (penaltyM + sybilOverlap);
  const kGrass = penaltyM / (penaltyM + grassEach);

  const savedFromSybil = stdSybil - pwSybil;
  const pctReduction = stdSybil > 0n ? Number((savedFromSybil * 1000n) / stdSybil) / 10 : 0;

  document.getElementById("lab-k-factor").textContent =
    `Sybil k = ${kSybil.toFixed(3)} · Organic k = ${kGrass.toFixed(3)}`;

  document.getElementById("lab-callout-title").textContent =
    savedFromSybil > 0n
      ? `Pairwise-QF reclaimed ${formatGnot(savedFromSybil)} (${pctReduction.toFixed(1)}%) from Sybil Ring capture`
      : `Pairwise-QF preserves grassroots parity across cohorts`;
  document.getElementById("lab-callout-text").textContent =
    `Co-funding overlap O(sybil) = ${sybilOverlap.toFixed(2)} GNOT lowers damping to k = ${kSybil.toFixed(3)} vs organic k = ${kGrass.toFixed(3)}, redirecting matching funds to Project C.`;

  const cohorts = [
    { name: "Project A · Solo Whale", meta: `1 donor · ${formatGnot(directWhale)}`, direct: directWhale, barColor: "#242320" },
    { name: "Project B · 2-Wallet Sybil", meta: `2 sybils × ${sybilProjects} proj · ${formatGnot(directSybil)}`, direct: directSybil, barColor: "#B53928" },
    { name: "Project C · Grassroots", meta: `${grassCount} donors · ${formatGnot(directGrass)}`, direct: directGrass, barColor: "#165B49" },
  ];
  const displayStd = [stdWhale, stdSybil, stdGrass];
  const displayPw = [pwWhale, pwSybil, pwGrass];

  document.getElementById("lab-comparison-svg").innerHTML = buildLabComparisonSVG(cohorts, displayStd, displayPw);

  const donorWeights = new Array(totalDonors).fill(0n);
  for (const row of matrix) {
    for (let d = 0; d < totalDonors; d++) donorWeights[d] += BigInt(row[d]);
  }
  const naka = nakamotoCoeff(donorWeights);
  const hhi = concentrationBps(donorWeights);
  const pwSum = displayPw.reduce((a, b) => a + b, 0n);

  document.getElementById("lab-metrics-badges").innerHTML = `
    <span>Σ ${formatGnot(pwSum)} (0 dust)</span>
    <span>Nakamoto ${naka}</span>
    <span>HHI ${hhi} bps</span>
  `;

  document.getElementById("lab-table-rows").innerHTML = cohorts
    .map((c, idx) => {
      const delta = displayPw[idx] - displayStd[idx];
      const deltaCls = delta > 0n ? "delta-pos" : delta < 0n ? "delta-neg" : "";
      const mult = c.direct > 0n ? (Number(displayPw[idx]) / Number(c.direct)).toFixed(2) : "0.00";
      return `
        <tr>
          <td><strong>${escapeHtml(c.name)}</strong></td>
          <td class="num mono">${formatGnotRich(c.direct)}</td>
          <td class="num mono" style="color:var(--ink-secondary);">${formatGnotRich(displayStd[idx])}</td>
          <td class="num mono" style="font-weight:600;">${formatGnotRich(displayPw[idx])}</td>
          <td class="num mono ${deltaCls}">${formatGnotRich(delta, true)}</td>
          <td class="num mono">${mult}×</td>
        </tr>
      `;
    })
    .join("");
}

// ============================================================
// RENDER VIEW 3: MILESTONE ESCROW
// ============================================================

function renderEscrow() {
  const r = state.rounds.find((x) => x.id === state.escrowRoundId) || state.rounds[0];
  const analysis = analyzeRound(r);
  const prop = analysis.proposals.find((p) => p.id === state.escrowPropId) || analysis.proposals[0];
  const rawProp = r.proposals.find((p) => p.id === prop.id);

  document.getElementById("escrow-proposal-chips").innerHTML = state.rounds
    .flatMap((rd) =>
      rd.proposals.map((pr) => {
        const active = rd.id === r.id && pr.id === prop.id;
        return `<button class="pick-btn ${active ? "active" : ""}" data-escrow-pick="${rd.id}:${pr.id}" type="button"><span class="mono">R${rd.id}.${pr.id}</span> ${escapeHtml(pr.title)}</button>`;
      })
    )
    .join("");

  const hasSubmitted = prop.milestones.some((m) => m.status === "SUBMITTED" || m.status === "RELEASED" || m.status === "DISPUTED");
  const hasQuorum = prop.milestones.some((m) => m.status === "RELEASED" || m.approvals >= prop.reqQuorum);
  const hasReleased = prop.milestones.some((m) => m.status === "RELEASED");
  const steps = [
    { num: "01", name: "Proposal Registered", state: "done" },
    { num: "02", name: "Escrow Funded", state: r.status === "FINALIZED" ? "done" : "active" },
    { num: "03", name: "Proof Submitted", state: hasSubmitted ? "done" : r.status === "FINALIZED" ? "active" : "" },
    { num: "04", name: `Quorum (${prop.reqQuorum}/${prop.eligibleAttestors})`, state: hasQuorum ? "done" : hasSubmitted ? "active" : "" },
    { num: "05", name: "Atomic Payout", state: hasReleased ? "done" : hasQuorum ? "active" : "" },
  ];
  document.getElementById("escrow-stepper").innerHTML = steps
    .map(
      (s) => `
      <div class="stage-item ${s.state}">
        <div class="stage-num mono">STEP ${s.num}</div>
        <div class="stage-name">${s.name}</div>
      </div>`
    )
    .join("");

  document.getElementById("escrow-bar-svg").innerHTML = buildEscrowSVG(prop, r);

  const statusCls = {
    RELEASED: "st-released",
    SUBMITTED: "st-submitted",
    DISPUTED: "st-disputed",
    REFUNDED: "st-refunded",
    PENDING: "",
  };

  document.getElementById("escrow-milestone-list").innerHTML = prop.milestones
    .map((m, idx) => {
      const tranche = prop.tranches[idx];
      const quorumMet = m.approvals >= prop.reqQuorum;
      let actions = "";
      if (r.status !== "FINALIZED") {
        actions = `<span class="mono" style="font-size:11.5px;color:var(--ink-muted);">Finalize Round 0${r.id} first to unlock milestone escrow.</span>`;
      } else if (m.status === "PENDING") {
        actions = `<button class="rule-btn sm" data-ms-action="submit:${idx}" type="button">Submit Deliverable Proof</button>`;
      } else if (m.status === "SUBMITTED") {
        actions = `
          <button class="rule-btn sm" data-ms-action="attest:${idx}" type="button">Attest (+1 Quorum)</button>
          <button class="rule-btn primary-rule sm" data-ms-action="release:${idx}" ${quorumMet ? "" : "disabled"} type="button">Release ${formatGnot(tranche)}</button>
          <button class="rule-btn danger-rule sm" data-ms-action="dispute:${idx}" type="button">Flag Dispute</button>
        `;
      } else if (m.status === "DISPUTED") {
        actions = `
          <button class="rule-btn primary-rule sm" data-ms-action="resolve-release:${idx}" type="button">Sponsor Override: Release</button>
          <button class="rule-btn danger-rule sm" data-ms-action="resolve-refund:${idx}" type="button">Sponsor Slash: Refund</button>
        `;
      } else if (m.status === "RELEASED") {
        actions = `<span class="mono" style="font-size:11.5px;color:var(--pine);">Disbursed atomically via banker.SendCoins (${formatGnot(tranche)})</span>`;
      } else if (m.status === "REFUNDED") {
        actions = `<span class="mono" style="font-size:11.5px;color:var(--ink-secondary);">Slashed tranche refunded to sponsor (${formatGnot(tranche)})</span>`;
      }

      const proofHtml = m.proofURI
        ? `<div class="proof-line mono">
            <span>Proof: ${escapeHtml(m.proofURI)}</span>
            <span>Commit: ${escapeHtml(m.commitHash)}</span>
           </div>`
        : "";
      const disputeHtml =
        m.status === "DISPUTED" && m.disputeReason
          ? `<div class="proof-line is-dispute">
               <span><strong>Dispute Flagged:</strong> ${escapeHtml(m.disputeReason)}</span>
             </div>`
          : "";

      return `
        <div class="milestone-row">
          <div class="milestone-head">
            <div>
              <div class="milestone-title">M${idx + 1}. ${escapeHtml(m.title)}</div>
              <div class="milestone-meta mono">
                <span>Weight <strong>${(m.bps / 100).toFixed(2)}%</strong></span>
                <span>Tranche <strong>${formatGnot(tranche)}</strong></span>
                <span>Attestations <strong>${m.approvals}/${prop.reqQuorum}</strong></span>
              </div>
            </div>
            <span class="status-label ${statusCls[m.status] || ""}">${m.status}</span>
          </div>
          ${proofHtml}
          ${disputeHtml}
          <div class="milestone-actions">${actions}</div>
        </div>
      `;
    })
    .join("");

  document.querySelectorAll("[data-ms-action]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const [action, idxStr] = btn.getAttribute("data-ms-action").split(":");
      const m = rawProp.milestones[Number(idxStr)];
      if (action === "submit") {
        m.status = "SUBMITTED";
        m.proofURI = `${rawProp.repoURL}/releases/tag/m${Number(idxStr) + 1}`;
        m.commitHash = `sha256:${(0x4a91f0 + Number(idxStr) * 9973).toString(16)}c8e2`;
        showToast(`Proof submitted for M${Number(idxStr) + 1}`);
      } else if (action === "attest") {
        m.approvals += 1;
        showToast(`Attestation recorded (${m.approvals}/${prop.reqQuorum})`);
      } else if (action === "release") {
        m.status = "RELEASED";
        showToast(`Released ${formatGnot(prop.tranches[Number(idxStr)])} via banker.SendCoins`);
      } else if (action === "dispute") {
        m.status = "DISPUTED";
        m.disputeReason = "Reviewer flagged incomplete benchmark tests in submitted commit.";
        showToast(`Dispute flagged on M${Number(idxStr) + 1} — escrow halted`);
      } else if (action === "resolve-release") {
        m.status = "RELEASED";
        showToast(`Sponsor resolved dispute -> Released tranche`);
      } else if (action === "resolve-refund") {
        m.status = "REFUNDED";
        showToast(`Sponsor slashed disputed tranche -> Refunded`);
      }
      renderOverview();
      renderEscrow();
      renderMirror();
    });
  });
}

// ============================================================
// RENDER VIEW 4: ON-CHAIN RECEIPTS, RENDER() & CLI BUILDER
// ============================================================

function renderOnChainReceipts() {
  const rows = [
    { label: "p/qfmath", info: DEPLOYED_TXS.qfmath, meta: state.pkgMeta.qfmath },
    { label: "r/quorumcraft", info: DEPLOYED_TXS.realm, meta: state.pkgMeta.realm },
  ];
  document.getElementById("onchain-deploy-rows").innerHTML = rows
    .map(({ info, meta }) => {
      const st = (meta?.status || "inert").toUpperCase();
      const cls = st === "LIVE" ? "st-released" : "st-submitted";
      const label = st === "LIVE" ? "LIVE ON-CHAIN" : "INERT · APPROVER QUEUE";
      return `
        <tr>
          <td class="mono" style="font-size:12px;">${escapeHtml(info.pkg)}</td>
          <td class="mono">#${info.height.toLocaleString("en-US")}</td>
          <td class="mono" style="font-size:11.5px;color:var(--ink-secondary);" title="${info.hexHash}">${escapeHtml(info.txHash.slice(0, 22))}…</td>
          <td class="num mono">${info.gasUsed.toLocaleString("en-US")}</td>
          <td class="num"><span class="status-label ${cls}">${label}</span></td>
        </tr>
      `;
    })
    .join("");
}

function generateLocalMirrorMarkdown(route) {
  const a1 = analyzeRound(state.rounds[0]);
  const a2 = analyzeRound(state.rounds[1]);
  const totalEscrowed = a1.activeEscrowed + a2.activeEscrowed;
  const totalReleased = a1.releasedTotal + a2.releasedTotal;

  if (route === "docs") {
    return `# QuorumCraft Architecture & CLI Guide

## 1. Pairwise-Bounded Anti-Collusion Quadratic Funding (p/qfmath)
Classic Quadratic Funding amplifies broad community consensus via \`score_p = (sum_d sqrt(c_{p,d}))^2 - sum_d c_{p,d}\`, but remains vulnerable to sybil rings splitting one whale across multiple wallets.

QuorumCraft implements Vitalik Buterin's **Pairwise Coordination Subsidy** in pure 128-bit integer arithmetic (zero floats, zero rounding dust):
- Pairwise overlap across all projects: \`O_{i,j} = sum_q sqrt(c_{q,i} * c_{q,j})\`
- Anti-collusion damping factor: \`k_{i,j} = M / (M + O_{i,j})\`
- Weighted project score: \`score_p = sum_{i < j} k_{i,j} * sqrt(c_{p,i} * c_{p,j})\`
- Largest-Remainder (Hamilton) dust apportionment guarantees \`sum(alloc) == matchingPool\`.

## 2. Milestone-Gated Escrow Lifecycle
1. \`CreateRound\` / \`FundMatchingPool\`: Sponsor locks real \`ugnot\` in realm vault.
2. \`SubmitProposal\`: Builder defines 2–4 milestones (\`Title:Bps|...\`, summing to \`10000\`).
3. \`Contribute\`: Community donates real \`ugnot\`; repeat donations aggregate automatically.
4. \`FinalizeRound\`: Deterministic \`PairwiseQF\` locks matched grants into proposal escrows.
5. \`SubmitMilestoneProof\` → \`AttestMilestone\` → \`ReleaseMilestone\`: Atomic \`banker.SendCoins\` payouts once quorum is met.`;
  }

  if (route === "round/1") {
    const rows = a1.proposals
      .map(
        (p) =>
          `| #${p.id} ${p.title} | ${p.donorCount} | ${formatGnot(p.direct)} | ${formatGnot(p.stdMatched)} | ${formatGnot(p.pwMatched)} | ${p.delta > 0n ? "+" : ""}${formatGnot(p.delta)} |`
      )
      .join("\n");
    return `# Round #1 — ${a1.round.name}

> ${a1.round.description}

## Telemetry
- Status: \`${a1.round.status}\` · Mode: \`${a1.round.mode}\` (M = \`${formatGnot(a1.round.penaltyCoeff)}\`)
- Matching Pool: \`${formatGnot(a1.round.matchingPool)}\` · Direct: \`${formatGnot(a1.directTotal)}\`
- Nakamoto Coefficient: \`${a1.nakamoto}\` · HHI Concentration: \`${a1.hhiBps} bps\`

## Pairwise-QF vs Standard-QF Comparison
| Proposal | Donors | Direct | Standard QF | Pairwise QF | Delta |
|---|---|---|---|---|---|
${rows}`;
  }

  if (route.startsWith("proposal/1/")) {
    const pid = Number(route.split("/")[2] || 3);
    const p = a1.proposals.find((x) => x.id === pid) || a1.proposals[2];
    const rows = p.milestones
      .map(
        (m, i) =>
          `| M${i + 1} | ${m.title} | ${(m.bps / 100).toFixed(2)}% | ${formatGnot(p.tranches[i])} | ${m.status} | ${m.approvals}/${p.reqQuorum} |`
      )
      .join("\n");
    return `# Proposal #1.${p.id} — ${p.title}

> ${p.summary}

## Escrow Summary
- Recipient: \`${p.recipient}\`
- Direct: \`${formatGnot(p.direct)}\` (${p.donorCount} donors) · Matched: \`${formatGnot(p.matched)}\`
- Total Funded Escrow: \`${formatGnot(p.totalGrant)}\` · Quorum: \`${p.reqQuorum}/${p.eligibleAttestors}\`

## Milestone Tranches
| # | Milestone | Weight | Tranche | Status | Quorum |
|---|---|---|---|---|---|
${rows}`;
  }

  return `# QuorumCraft — Pairwise Quadratic Funding & Milestone Escrow

> Deterministic anti-collusion Quadratic Funding (\`p/qfmath\`) paired with quorum-attested milestone escrow in native \`ugnot\` on Gno.land.

## Protocol Treasury
| Metric | Value |
|---|---|
| Active Escrowed Ledger | \`${formatGnot(totalEscrowed)}\` |
| Milestone Payouts Released | \`${formatGnot(totalReleased)}\` |
| Grant Rounds (Open / Total) | \`1 / 2\` |
| Realm Package Path | \`${REALM_PKG}\` |

## Grant Rounds
| Round | Mode | Status | Matching Pool | Direct | Proposals |
|---|---|---|---|---|---|
| #1 ${a1.round.name} | \`${a1.round.mode}\` | \`${a1.round.status}\` | \`${formatGnot(a1.round.matchingPool)}\` | \`${formatGnot(a1.directTotal)}\` | ${a1.proposals.length} |
| #2 ${a2.round.name} | \`${a2.round.mode}\` | \`${a2.round.status}\` | \`${formatGnot(a2.round.matchingPool)}\` | \`${formatGnot(a2.directTotal)}\` | ${a2.proposals.length} |`;
}

function renderSimpleMarkdown(md, inlineSvgHtml = "") {
  const lines = md.split("\n");
  let html = "";
  let inTable = false;
  let inCode = false;
  let codeBuf = [];

  const fmtInline = (s) =>
    escapeHtml(s)
      .replace(/`([^`]+)`/g, "<code>$1</code>")
      .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");

  const closeTable = () => {
    if (inTable) {
      html += "</tbody></table></div>";
      inTable = false;
    }
  };

  for (const rawLine of lines) {
    const line = rawLine.trimEnd();
    if (line.startsWith("```")) {
      closeTable();
      if (inCode) {
        html += `<pre>${escapeHtml(codeBuf.join("\n"))}</pre>`;
        codeBuf = [];
        inCode = false;
      } else {
        inCode = true;
      }
      continue;
    }
    if (inCode) {
      codeBuf.push(rawLine);
      continue;
    }

    const svgImgMatch = line.match(/^!\[([^\]]*)\]\((data:image\/svg\+xml;base64,[A-Za-z0-9+/=]+)\)$/);
    if (svgImgMatch) {
      closeTable();
      html += `<img alt="${escapeHtml(svgImgMatch[1])}" src="${svgImgMatch[2]}" />`;
      continue;
    }

    if (line.startsWith("|")) {
      const cells = line.split("|").slice(1, -1).map((c) => c.trim());
      if (cells.every((c) => /^-+$/.test(c))) continue;
      if (!inTable) {
        html += '<div class="table-scroll" style="margin:12px 0;"><table class="ledger-table"><thead><tr>';
        html += cells.map((c) => `<th>${fmtInline(c)}</th>`).join("");
        html += "</tr></thead><tbody>";
        inTable = true;
      } else {
        html += "<tr>" + cells.map((c) => `<td>${fmtInline(c)}</td>`).join("") + "</tr>";
      }
      continue;
    }
    closeTable();

    if (line.startsWith("# ")) html += `<h1>${fmtInline(line.slice(2))}</h1>`;
    else if (line.startsWith("## ")) html += `<h2>${fmtInline(line.slice(3))}</h2>`;
    else if (line.startsWith("> ")) html += `<blockquote>${fmtInline(line.slice(2))}</blockquote>`;
    else if (line.startsWith("- ") || /^\d+\.\s/.test(line)) html += `<p style="padding-left:10px;">· ${fmtInline(line.replace(/^(-\s|\d+\.\s)/, ""))}</p>`;
    else if (line.trim() !== "") html += `<p>${fmtInline(line)}</p>`;
  }
  closeTable();
  if (inlineSvgHtml) {
    html += `<div class="figure-frame" style="margin-top:14px;">${inlineSvgHtml}</div>`;
  }
  return html;
}

function renderMirror() {
  const noteEl = document.getElementById("render-source-note");
  const outEl = document.getElementById("render-mirror-output");
  const live = state.liveRenderResult;

  if (live && live.live && live.route === state.renderRoute) {
    noteEl.innerHTML = `<span class="status-label st-released">LIVE ONYX-1</span>&nbsp; Queried <span class="mono">${escapeHtml(live.queryArg)}</span> at height <span class="mono">#${live.height}</span>.`;
    outEl.innerHTML = renderSimpleMarkdown(live.markdown);
    return;
  }

  const realmStatus = state.pkgMeta?.realm?.status === "inert"
    ? "Realm parked on onyx-1 at block #1,420,220 (inert approver queue) — displaying exact Render() mirror."
    : "Displaying exact local Render() mirror ready for onyx-1.";
  noteEl.textContent = realmStatus;

  let extraSvg = "";
  const a1 = analyzeRound(state.rounds[0]);
  if (state.renderRoute === "" || state.renderRoute === "round/1") {
    extraSvg = buildOverviewChartSVG(a1, true);
  } else if (state.renderRoute.startsWith("proposal/1/")) {
    const pid = Number(state.renderRoute.split("/")[2] || 3);
    const p = a1.proposals.find((x) => x.id === pid) || a1.proposals[2];
    extraSvg = buildEscrowSVG(p, a1.round);
  }
  outEl.innerHTML = renderSimpleMarkdown(generateLocalMirrorMarkdown(state.renderRoute), extraSvg);
}

// ============================================================
// GNOKEY CLI BUILDER
// ============================================================

const CLI_SCHEMAS = {
  CreateRound: {
    send: "5000000ugnot",
    fields: [
      { id: "name", label: "name (string)", val: "Onyx Public Goods #1" },
      { id: "desc", label: "description (string)", val: "Pairwise-QF round for Gno builders" },
      { id: "mode", label: "mode (0=Standard, 1=Pairwise)", val: "1" },
      { id: "penalty", label: "penaltyCoeff M (ugnot)", val: "250000" },
      { id: "quorum", label: "quorumBps (1..10000)", val: "5000" },
      { id: "duration", label: "durationBlocks (0=sponsor)", val: "0" },
    ],
  },
  FundMatchingPool: { send: "2000000ugnot", fields: [{ id: "roundId", label: "roundID (int)", val: "1" }] },
  AddReviewer: {
    send: "",
    fields: [
      { id: "roundId", label: "roundID (int)", val: "1" },
      { id: "reviewer", label: "reviewer (address)", val: DEPLOYER_ADDR },
    ],
  },
  SubmitProposal: {
    send: "",
    fields: [
      { id: "roundId", label: "roundID (int)", val: "1" },
      { id: "title", label: "title (string)", val: "Open Gno State Inspector" },
      { id: "repo", label: "repoURL (string)", val: "https://github.com/LoganZ2/quorumcraft" },
      { id: "summary", label: "summary (string)", val: "Real-time AVL tree and realm storage visualizer" },
      { id: "ms", label: "milestoneSpec (sum=10000)", val: "Spec & Tests:3000|Testnet Deploy:4000|Audit & Docs:3000", full: true },
    ],
  },
  Contribute: {
    send: "500000ugnot",
    fields: [
      { id: "roundId", label: "roundID (int)", val: "1" },
      { id: "propId", label: "proposalID (int)", val: "1" },
    ],
  },
  FinalizeRound: { send: "", fields: [{ id: "roundId", label: "roundID (int)", val: "1" }] },
  SubmitMilestoneProof: {
    send: "",
    fields: [
      { id: "roundId", label: "roundID (int)", val: "1" },
      { id: "propId", label: "proposalID (int)", val: "1" },
      { id: "mIdx", label: "milestoneIdx (0-indexed)", val: "0" },
      { id: "proof", label: "proofURI (string)", val: "https://github.com/LoganZ2/quorumcraft/releases/v1.0" },
      { id: "hash", label: "commitHash (string)", val: "sha256:9a2e41f8c3" },
    ],
  },
  AttestMilestone: {
    send: "",
    fields: [
      { id: "roundId", label: "roundID (int)", val: "1" },
      { id: "propId", label: "proposalID (int)", val: "1" },
      { id: "mIdx", label: "milestoneIdx (0-indexed)", val: "0" },
    ],
  },
  ReleaseMilestone: {
    send: "",
    fields: [
      { id: "roundId", label: "roundID (int)", val: "1" },
      { id: "propId", label: "proposalID (int)", val: "1" },
      { id: "mIdx", label: "milestoneIdx (0-indexed)", val: "0" },
    ],
  },
  DisputeMilestone: {
    send: "",
    fields: [
      { id: "roundId", label: "roundID (int)", val: "1" },
      { id: "propId", label: "proposalID (int)", val: "1" },
      { id: "mIdx", label: "milestoneIdx (0-indexed)", val: "0" },
      { id: "reason", label: "reason (string)", val: "Missing integration tests in release tag", full: true },
    ],
  },
  ResolveDispute: {
    send: "",
    fields: [
      { id: "roundId", label: "roundID (int)", val: "1" },
      { id: "propId", label: "proposalID (int)", val: "1" },
      { id: "mIdx", label: "milestoneIdx (0-indexed)", val: "0" },
      { id: "release", label: "releaseToRecipient (true/false)", val: "false" },
    ],
  },
};

function renderCliFields() {
  const fn = document.getElementById("cli-func").value;
  const schema = CLI_SCHEMAS[fn];
  document.getElementById("cli-send").value = schema.send;
  document.getElementById("cli-dynamic-args").innerHTML = schema.fields
    .map(
      (f) => `
      <div class="field ${f.full ? "full" : ""}">
        <label for="cli-arg-${f.id}">${escapeHtml(f.label)}</label>
        <input id="cli-arg-${f.id}" data-cli-arg type="text" value="${escapeHtml(f.val)}" />
      </div>`
    )
    .join("");
  document.querySelectorAll("[data-cli-arg]").forEach((inp) => inp.addEventListener("input", updateCliPreview));
  updateCliPreview();
}

function updateCliPreview() {
  const fn = document.getElementById("cli-func").value;
  const key = document.getElementById("cli-key").value.trim() || "quorumcraft";
  const send = document.getElementById("cli-send").value.trim();
  const args = Array.from(document.querySelectorAll("[data-cli-arg]")).map((inp) => {
    const v = inp.value;
    return /[\s|:]/.test(v) ? `"${v.replace(/"/g, '\\"')}"` : v;
  });

  const parts = [
    `gnokey maketx call`,
    `  -pkgpath "${REALM_PKG}"`,
    `  -func "${fn}"`,
    ...args.map((a) => `  -args ${a}`),
  ];
  if (send) parts.push(`  -send "${send}"`);
  parts.push(
    `  -gas-fee 1000000ugnot`,
    `  -gas-wanted 5000000`,
    `  -broadcast`,
    `  -chainid ${ONYX_CHAIN_ID}`,
    `  -remote ${ONYX_RPC_URL}`,
    `  ${key}`
  );
  document.getElementById("cli-preview").textContent = parts.join(" \\\n");
}

// ============================================================
// LIVE ONYX-1 RPC & PACKAGE META TELEMETRY
// ============================================================

async function refreshChainTelemetry() {
  const dot = document.getElementById("rpc-dot");
  const txt = document.getElementById("rpc-status-text");
  const pkgStateEl = document.getElementById("pkg-live-state");

  const [chainRes, metaMath, metaRealm] = await Promise.all([
    fetchChainStatus(),
    queryPackageMeta(QFMATH_PKG),
    queryPackageMeta(REALM_PKG),
  ]);

  state.rpcStatus = chainRes;
  if (chainRes.connected) {
    dot.className = "chain-dot live";
    txt.textContent = `${chainRes.chainId} · #${chainRes.latestBlockHeight.toLocaleString("en-US")}`;
  } else {
    dot.className = "chain-dot offline";
    txt.textContent = `onyx-1 · mirror mode`;
  }

  if (metaMath.ok) state.pkgMeta.qfmath = metaMath;
  if (metaRealm.ok) state.pkgMeta.realm = metaRealm;

  const rStatus = (state.pkgMeta.realm?.status || "inert").toLowerCase();
  if (rStatus === "live") {
    pkgStateEl.textContent = "LIVE · ON-CHAIN";
    pkgStateEl.className = "spec-state";
  } else {
    pkgStateEl.textContent = "DEPLOYED · INERT QUEUE";
    pkgStateEl.className = "spec-state pending";
  }

  renderOnChainReceipts();
  renderMirror();
}

function switchTab(tabId) {
  state.activeTab = tabId;
  document.querySelectorAll(".nav-link").forEach((btn) => {
    const active = btn.dataset.tab === tabId;
    btn.classList.toggle("active", active);
    btn.setAttribute("aria-selected", String(active));
  });
  document.querySelectorAll(".view-panel").forEach((panel) => {
    panel.classList.toggle("active", panel.id === `view-${tabId}`);
  });
}

function wireEvents() {
  document.querySelectorAll(".nav-link").forEach((btn) => {
    btn.addEventListener("click", () => switchTab(btn.dataset.tab));
  });

  document.querySelector(".wordmark").addEventListener("click", (e) => {
    e.preventDefault();
    switchTab("overview");
  });

  document.getElementById("round-selector").addEventListener("click", (e) => {
    const card = e.target.closest("[data-select-round]");
    if (!card) return;
    state.selectedRoundId = Number(card.dataset.selectRound);
    renderOverview();
  });

  document.getElementById("overview-proposal-rows").addEventListener("click", (e) => {
    const btn = e.target.closest("[data-inspect-escrow]");
    if (!btn) return;
    const [rid, pid] = btn.dataset.inspectEscrow.split(":").map(Number);
    state.escrowRoundId = rid;
    state.escrowPropId = pid;
    renderEscrow();
    switchTab("escrow");
  });

  document.getElementById("toggle-std-ghost").addEventListener("click", (e) => {
    state.showStandardOverlay = !state.showStandardOverlay;
    e.currentTarget.classList.toggle("active", state.showStandardOverlay);
    renderOverview();
  });

  const bindSlider = (id, key) => {
    document.getElementById(id).addEventListener("input", (e) => {
      state.lab[key] = Number(e.target.value);
      renderLab();
    });
  };
  bindSlider("sl-pool", "poolGnot");
  bindSlider("sl-m", "penaltyM");
  bindSlider("sl-whale", "whaleGnot");
  bindSlider("sl-sybil", "sybilPerWallet");
  bindSlider("sl-sybil-projects", "sybilProjects");
  bindSlider("sl-grass-count", "grassCount");
  bindSlider("sl-grass-amt", "grassEach");

  const presets = {
    sybil: { poolGnot: 10, penaltyM: 0.25, whaleGnot: 1.5, sybilPerWallet: 0.75, sybilProjects: 2, grassCount: 10, grassEach: 0.12 },
    whale: { poolGnot: 12, penaltyM: 0.5, whaleGnot: 4.5, sybilPerWallet: 0.25, sybilProjects: 1, grassCount: 12, grassEach: 0.10 },
    strict: { poolGnot: 10, penaltyM: 0.15, whaleGnot: 1.0, sybilPerWallet: 1.0, sybilProjects: 3, grassCount: 8, grassEach: 0.10 },
    balanced: { poolGnot: 10, penaltyM: 1.5, whaleGnot: 0.8, sybilPerWallet: 0.4, sybilProjects: 1, grassCount: 6, grassEach: 0.18 },
  };
  document.querySelectorAll("[data-preset]").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll("[data-preset]").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      Object.assign(state.lab, presets[btn.dataset.preset]);
      document.getElementById("sl-pool").value = state.lab.poolGnot;
      document.getElementById("sl-m").value = state.lab.penaltyM;
      document.getElementById("sl-whale").value = state.lab.whaleGnot;
      document.getElementById("sl-sybil").value = state.lab.sybilPerWallet;
      document.getElementById("sl-sybil-projects").value = state.lab.sybilProjects;
      document.getElementById("sl-grass-count").value = state.lab.grassCount;
      document.getElementById("sl-grass-amt").value = state.lab.grassEach;
      renderLab();
    });
  });

  document.getElementById("escrow-proposal-chips").addEventListener("click", (e) => {
    const chip = e.target.closest("[data-escrow-pick]");
    if (!chip) return;
    const [rid, pid] = chip.dataset.escrowPick.split(":").map(Number);
    state.escrowRoundId = rid;
    state.escrowPropId = pid;
    renderEscrow();
  });

  document.getElementById("btn-reset-escrow").addEventListener("click", () => {
    state.rounds = createInitialRounds();
    renderOverview();
    renderEscrow();
    renderMirror();
    showToast("Escrow simulation state reset");
  });

  document.getElementById("render-route-chips").addEventListener("click", (e) => {
    const chip = e.target.closest("[data-route]");
    if (!chip) return;
    document.querySelectorAll("#render-route-chips .route-tab").forEach((c) => c.classList.remove("active"));
    chip.classList.add("active");
    state.renderRoute = chip.dataset.route;
    renderMirror();
  });

  document.getElementById("btn-fetch-rpc").addEventListener("click", async () => {
    const btn = document.getElementById("btn-fetch-rpc");
    btn.disabled = true;
    btn.textContent = "Querying…";
    const res = await queryRealmRender(state.renderRoute);
    state.liveRenderResult = { ...res, route: state.renderRoute };
    btn.disabled = false;
    btn.textContent = "Query Onyx-1";
    renderMirror();
    showToast(res.live ? "Loaded live Render() from onyx-1" : "Realm in onyx-1 inert queue (#1,420,220) — showing mirror");
  });

  document.getElementById("cli-func").addEventListener("change", renderCliFields);
  document.getElementById("cli-key").addEventListener("input", updateCliPreview);
  document.getElementById("cli-send").addEventListener("input", updateCliPreview);
  document.getElementById("btn-copy-cli").addEventListener("click", async () => {
    const cmd = document.getElementById("cli-preview").textContent;
    try {
      await navigator.clipboard.writeText(cmd);
      showToast("Copied gnokey command to clipboard");
    } catch {
      showToast("Command ready in preview");
    }
  });
}

// Bootstrap
wireEvents();
renderOverview();
renderLab();
renderEscrow();
renderOnChainReceipts();
renderMirror();
renderCliFields();
refreshChainTelemetry();
