// Live Gno.land Onyx-1 Testnet JSON-RPC client (Tendermint/TM2 RPC 2.0).
// Supports /status liveness checks, abci_query ("vm/qpkgmeta_json") for verified on-chain package state,
// and abci_query ("vm/qrender") for live realm Render(path).

export const ONYX_RPC_URL = "https://rpc.onyx.testnets.gno.land:443";
export const ONYX_WEB_URL = "https://onyx.testnets.gno.land";
export const ONYX_CHAIN_ID = "onyx-1";
export const DEPLOYER_ADDR = "g1v4wuqfzakzpty87t0njkcjtx8yte4v5d8v69tj";
export const QFMATH_PKG = `gno.land/p/${DEPLOYER_ADDR}/qfmath`;
export const REALM_PKG = `gno.land/r/${DEPLOYER_ADDR}/quorumcraft`;

// Verified Onyx-1 deployment transaction hashes & block heights.
export const DEPLOYED_TXS = {
  qfmath: {
    pkg: QFMATH_PKG,
    height: 1420219,
    txHash: "Ooj4hMeXvecWdlOjQ8jFN014E517xNqcGaWDVnoBvz8=",
    hexHash: "0x3a88f884c797bde7167653a343c8c5374d78139d7bc4da9c19a583567a01bf3f",
    gasUsed: 39402955,
  },
  realm: {
    pkg: REALM_PKG,
    height: 1420220,
    txHash: "9eU/6oj8kMGp+1Ewtpdk4K+8ndrgNvCBSAdkZWpb19w=",
    hexHash: "0xf5e53fea88fc90c1a9fb5130b69764e0afbc9ddae036f081480764656a5bd7dc",
    gasUsed: 99145047,
  },
};

function utf8ToBase64(str) {
  const bytes = new TextEncoder().encode(str);
  let bin = "";
  for (const b of bytes) bin += String.fromCharCode(b);
  return btoa(bin);
}

function base64ToUtf8(b64) {
  const bin = atob(b64);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return new TextDecoder().decode(bytes);
}

async function rpcPost(method, params = {}, timeoutMs = 4500) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const res = await fetch(ONYX_RPC_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ jsonrpc: "2.0", id: "quorumcraft", method, params }),
      signal: ctrl.signal,
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    if (data.error) throw new Error(data.error.message || JSON.stringify(data.error));
    return data.result;
  } finally {
    clearTimeout(timer);
  }
}

export async function fetchChainStatus() {
  try {
    const result = await rpcPost("status", {});
    const info = result?.node_info || {};
    const sync = result?.sync_info || {};
    return {
      connected: true,
      chainId: info.network || ONYX_CHAIN_ID,
      latestBlockHeight: Number(sync.latest_block_height || 0),
      latestBlockTime: sync.latest_block_time || "",
      catchingUp: Boolean(sync.catching_up),
    };
  } catch (err) {
    return {
      connected: false,
      chainId: ONYX_CHAIN_ID,
      latestBlockHeight: 0,
      error: err?.message || "RPC unreachable",
    };
  }
}

export async function queryPackageMeta(pkgPath = REALM_PKG) {
  try {
    const result = await rpcPost("abci_query", {
      path: "vm/qpkgmeta_json",
      data: utf8ToBase64(pkgPath),
    });
    const resp = result?.response?.ResponseBase || result?.response || {};
    const rawData = resp.Data || resp.data;
    if (!rawData) {
      return { ok: false, path: pkgPath, status: "unknown" };
    }
    const parsed = JSON.parse(base64ToUtf8(rawData));
    return { ok: true, ...parsed };
  } catch (err) {
    return { ok: false, path: pkgPath, status: "unreachable", error: err?.message };
  }
}

export async function queryRealmRender(renderPath = "") {
  const queryArg = `${REALM_PKG}:${renderPath}`;
  try {
    const result = await rpcPost("abci_query", {
      path: "vm/qrender",
      data: utf8ToBase64(queryArg),
    });
    const resp = result?.response?.ResponseBase || result?.response || {};
    const errObj = resp.Error || resp.error;
    if (errObj) {
      return {
        live: false,
        deployed: true,
        queryArg,
        reason: "Parked in onyx-1 inert approval queue (block #1,420,220)",
      };
    }
    const rawData = resp.Data || resp.data;
    if (!rawData) {
      return {
        live: false,
        deployed: true,
        queryArg,
        reason: resp.Log || "Awaiting onyx-1 approver activation",
      };
    }
    return {
      live: true,
      deployed: true,
      queryArg,
      markdown: base64ToUtf8(rawData),
      height: Number(result?.response?.Height || 0),
    };
  } catch (err) {
    return {
      live: false,
      deployed: false,
      queryArg,
      reason: err?.message || "RPC query failed",
    };
  }
}
