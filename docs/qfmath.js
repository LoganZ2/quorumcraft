// Exact BigInt port of gno.land/p/g1v4wuqfzakzpty87t0njkcjtx8yte4v5d8v69tj/qfmath.
// Zero floating-point arithmetic: matches the on-chain Gno 128-bit integer math 1:1.

const SQRT_SCALE2 = 100_000_000n;
const K_PRECISION = 1_000_000_000n;
const BPS_SCALE = 10_000n;

export function isqrtBigInt(n) {
  const v = BigInt(n);
  if (v < 0n) throw new RangeError("qfmath: negative input to isqrt");
  if (v < 2n) return v;
  let x = 1n << BigInt((v.toString(2).length + 1) >> 1);
  while (true) {
    const next = (x + v / x) >> 1n;
    if (next >= x) return x;
    x = next;
  }
}

function scaledSqrt(c) {
  const v = BigInt(c);
  if (v < 0n) throw new RangeError("qfmath: negative contribution");
  if (v === 0n) return 0n;
  const scaled = v * SQRT_SCALE2;
  let r = isqrtBigInt(scaled);
  const rem = scaled - r * r;
  if (rem > r) r += 1n;
  return r;
}

function precomputeSqrts(matrix) {
  let maxDonors = 0;
  for (const row of matrix) {
    if (row.length > maxDonors) maxDonors = row.length;
  }
  const sqrts = [];
  const directSums = [];
  let anyFunded = false;
  for (let p = 0; p < matrix.length; p++) {
    const row = matrix[p];
    const sRow = new Array(maxDonors).fill(0n);
    let dSum = 0n;
    for (let d = 0; d < row.length; d++) {
      const c = BigInt(row[d] || 0);
      if (c > 0n) {
        sRow[d] = scaledSqrt(c);
        dSum += c;
        anyFunded = true;
      }
    }
    sqrts.push(sRow);
    directSums.push(dSum);
  }
  return { sqrts, directSums, anyFunded, numDonors: maxDonors };
}

function apportionHamilton(scores, pool) {
  const poolB = BigInt(pool);
  const n = scores.length;
  const alloc = new Array(n).fill(0n);
  if (n === 0 || poolB === 0n) return alloc;

  let total = 0n;
  for (const s of scores) total += s;
  if (total === 0n) return alloc;

  const rems = [];
  let allocated = 0n;
  for (let i = 0; i < n; i++) {
    if (scores[i] === 0n) {
      rems.push({ idx: i, rem: 0n });
      continue;
    }
    const num = scores[i] * poolB;
    const q = num / total;
    const r = num % total;
    alloc[i] = q;
    allocated += q;
    rems.push({ idx: i, rem: r });
  }

  let dust = Number(poolB - allocated);
  if (dust > 0) {
    rems.sort((a, b) => {
      if (a.rem !== b.rem) return a.rem > b.rem ? -1 : 1;
      return a.idx - b.idx;
    });
    for (let k = 0; k < dust && k < n; k++) {
      alloc[rems[k].idx] += 1n;
    }
  }
  return alloc;
}

export function standardQF(contributions, matchingPool) {
  const poolB = BigInt(matchingPool);
  const n = contributions.length;
  if (n === 0) return [];
  if (poolB === 0n) return new Array(n).fill(0n);

  const { sqrts, directSums, anyFunded, numDonors } = precomputeSqrts(contributions);
  if (!anyFunded) return new Array(n).fill(0n);

  const scores = new Array(n).fill(0n);
  let totalScore = 0n;
  for (let p = 0; p < n; p++) {
    const sRow = sqrts[p];
    let pScore = 0n;
    for (let i = 0; i < numDonors; i++) {
      const si = sRow[i];
      if (si === 0n) continue;
      for (let j = i + 1; j < numDonors; j++) {
        const sj = sRow[j];
        if (sj === 0n) continue;
        pScore += si * sj;
      }
    }
    scores[p] = pScore;
    totalScore += pScore;
  }

  if (totalScore === 0n) {
    for (let p = 0; p < n; p++) {
      if (directSums[p] > 0n) {
        scores[p] = isqrtBigInt(directSums[p] * SQRT_SCALE2);
      }
    }
  }
  return apportionHamilton(scores, poolB);
}

export function pairwiseQF(contributions, matchingPool, penaltyCoeff) {
  const poolB = BigInt(matchingPool);
  const mB = BigInt(penaltyCoeff);
  if (mB <= 0n) throw new RangeError("qfmath: penaltyCoeff must be positive");
  const n = contributions.length;
  if (n === 0) return [];
  if (poolB === 0n) return new Array(n).fill(0n);

  const { sqrts, directSums, anyFunded, numDonors } = precomputeSqrts(contributions);
  if (!anyFunded) return new Array(n).fill(0n);

  const mScaled = mB * SQRT_SCALE2;
  const mScaledNum = mScaled * K_PRECISION;
  const scores = new Array(n).fill(0n);
  let totalScore = 0n;

  for (let i = 0; i < numDonors; i++) {
    for (let j = i + 1; j < numDonors; j++) {
      let overlapScaled = 0n;
      for (let p = 0; p < n; p++) {
        const si = sqrts[p][i];
        const sj = sqrts[p][j];
        if (si !== 0n && sj !== 0n) {
          overlapScaled += si * sj;
        }
      }
      if (overlapScaled === 0n) continue;

      let kFixed = mScaledNum / (mScaled + overlapScaled);
      if (kFixed === 0n) kFixed = 1n;

      for (let p = 0; p < n; p++) {
        const si = sqrts[p][i];
        const sj = sqrts[p][j];
        if (si !== 0n && sj !== 0n) {
          const weighted = si * sj * kFixed;
          scores[p] += weighted;
          totalScore += weighted;
        }
      }
    }
  }

  if (totalScore === 0n) {
    for (let p = 0; p < n; p++) {
      if (directSums[p] > 0n) {
        scores[p] = isqrtBigInt(directSums[p] * SQRT_SCALE2);
      }
    }
  }
  return apportionHamilton(scores, poolB);
}

export function collusionDelta(stdAlloc, pwAlloc) {
  return stdAlloc.map((s, i) => BigInt(pwAlloc[i]) - BigInt(s));
}

export function nakamotoCoeff(weights) {
  const pos = weights.map((w) => BigInt(w || 0)).filter((w) => w > 0n);
  if (pos.length === 0) return 0;
  pos.sort((a, b) => (a > b ? -1 : a < b ? 1 : 0));
  const total = pos.reduce((a, b) => a + b, 0n);
  let acc = 0n;
  for (let i = 0; i < pos.length; i++) {
    acc += pos[i];
    if (acc * 2n > total) return i + 1;
  }
  return pos.length;
}

export function concentrationBps(weights) {
  const pos = weights.map((w) => BigInt(w || 0)).filter((w) => w > 0n);
  if (pos.length === 0) return 0;
  let total = 0n;
  let sumSq = 0n;
  for (const w of pos) {
    total += w;
    sumSq += w * w;
  }
  if (total === 0n) return 0;
  return Number((sumSq * BPS_SCALE) / (total * total));
}

export function topShareBps(weights) {
  const pos = weights.map((w) => BigInt(w || 0)).filter((w) => w > 0n);
  if (pos.length === 0) return 0;
  let total = 0n;
  let maxW = 0n;
  for (const w of pos) {
    total += w;
    if (w > maxW) maxW = w;
  }
  return Number((maxW * BPS_SCALE) / total);
}

export function formatGnot(ugnot, decimals = 2) {
  const v = BigInt(ugnot || 0);
  const neg = v < 0n ? "-" : "";
  const abs = v < 0n ? -v : v;
  const whole = abs / 1_000_000n;
  const rem = abs % 1_000_000n;
  const scale = 10n ** BigInt(6 - decimals);
  const frac = (rem / scale).toString().padStart(decimals, "0");
  return `${neg}${whole.toLocaleString("en-US")}.${frac} GNOT`;
}

export function formatUgnot(ugnot) {
  return `${BigInt(ugnot || 0).toLocaleString("en-US")} ugnot`;
}

export function formatBps(bps) {
  const n = Number(bps || 0);
  return `${(n / 100).toFixed(2)}%`;
}
