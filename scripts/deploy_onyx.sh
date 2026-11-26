#!/usr/bin/env bash
set -euo pipefail

# QuorumCraft — Onyx-1 Testnet Deployment & Live Demo Transaction Script
# Deploys:
#   1) gno.land/p/g1v4wuqfzakzpty87t0njkcjtx8yte4v5d8v69tj/qfmath
#   2) gno.land/r/g1v4wuqfzakzpty87t0njkcjtx8yte4v5d8v69tj/quorumcraft
# Then executes a live end-to-end Pairwise-QF + Milestone Escrow demo on onyx-1.
#
# Usage:
#   KEY_NAME=deployer GNO_KEY_PASS=... ./scripts/deploy_onyx.sh
#   (Optional: RUN_DEMO=0 to only deploy packages without demo transactions)

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
GNOKEY="${GNOKEY:-/Users/loganz2/.gemini/antigravity/scratch/ai-money-goal/gno-tools/bin/gnokey}"
CHAIN_ID="${CHAIN_ID:-onyx-1}"
REMOTE="${REMOTE:-https://rpc.onyx.testnets.gno.land:443}"
KEY_NAME="${KEY_NAME:-deployer}"
DEPLOYER="g1v4wuqfzakzpty87t0njkcjtx8yte4v5d8v69tj"
QFMATH_PATH="gno.land/p/${DEPLOYER}/qfmath"
REALM_PATH="gno.land/r/${DEPLOYER}/quorumcraft"
GAS_FEE="${GAS_FEE:-1000000ugnot}"
GAS_WANTED="${GAS_WANTED:-10000000}"
MAX_DEPOSIT="${MAX_DEPOSIT:-5000000ugnot}"
RUN_DEMO="${RUN_DEMO:-1}"

run_gnokey() {
  if [[ -n "${GNO_KEY_PASS:-}" ]]; then
    printf "%s\n" "$GNO_KEY_PASS" | "$GNOKEY" "$@" -insecure-password-stdin
  else
    "$GNOKEY" "$@"
  fi
}

echo "==> Checking Onyx-1 RPC connectivity (${REMOTE})"
curl -sf "${REMOTE}/status" | head -c 260 && echo ""

echo "==> 1/2 Deploying pure package: ${QFMATH_PATH}"
run_gnokey maketx addpkg \
  -pkgpath "${QFMATH_PATH}" \
  -pkgdir "${ROOT_DIR}/gno/p/qfmath" \
  -gas-fee "${GAS_FEE}" \
  -gas-wanted "${GAS_WANTED}" \
  -max-deposit "${MAX_DEPOSIT}" \
  -broadcast \
  -chainid "${CHAIN_ID}" \
  -remote "${REMOTE}" \
  "${KEY_NAME}"

echo "==> 2/2 Deploying stateful realm: ${REALM_PATH}"
run_gnokey maketx addpkg \
  -pkgpath "${REALM_PATH}" \
  -pkgdir "${ROOT_DIR}/gno/r/quorumcraft" \
  -gas-fee "${GAS_FEE}" \
  -gas-wanted "${GAS_WANTED}" \
  -max-deposit "${MAX_DEPOSIT}" \
  -broadcast \
  -chainid "${CHAIN_ID}" \
  -remote "${REMOTE}" \
  "${KEY_NAME}"

if [[ "${RUN_DEMO}" == "1" ]]; then
  echo "==> Running live demo transactions on ${CHAIN_ID}"

  echo "--> CreateRound #1 (PairwiseQF, M=250000 ugnot, 50% quorum, 2 GNOT initial pool)"
  run_gnokey maketx call \
    -pkgpath "${REALM_PATH}" \
    -func "CreateRound" \
    -args "Onyx Public Goods Round #1" \
    -args "Pairwise-bounded anti-collusion quadratic funding with quorum milestone escrow." \
    -args "1" \
    -args "250000" \
    -args "5000" \
    -args "0" \
    -send "2000000ugnot" \
    -gas-fee "${GAS_FEE}" \
    -gas-wanted "5000000" \
    -broadcast \
    -chainid "${CHAIN_ID}" \
    -remote "${REMOTE}" \
    "${KEY_NAME}"

  echo "--> SubmitProposal #1.1"
  run_gnokey maketx call \
    -pkgpath "${REALM_PATH}" \
    -func "SubmitProposal" \
    -args "1" \
    -args "Open Gno State Inspector" \
    -args "https://github.com/quorumcraft/gno-inspector" \
    -args "Real-time AVL tree and realm storage visualizer for Gno.land builders." \
    -args "AVL Parser & Tests:3000|Onyx Testnet Deploy:4000|Audit & Docs:3000" \
    -gas-fee "${GAS_FEE}" \
    -gas-wanted "5000000" \
    -broadcast \
    -chainid "${CHAIN_ID}" \
    -remote "${REMOTE}" \
    "${KEY_NAME}"

  echo "==> Verifying live Render(\"\") over RPC"
  "$GNOKEY" query "vm/qrender" -data "${REALM_PATH}:" -remote "${REMOTE}" | head -n 40
fi

echo "==> Done! Explorer URL: https://onyx.testnets.gno.land/r/${DEPLOYER}/quorumcraft"
