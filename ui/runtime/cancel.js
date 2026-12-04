/** Cancel politikası: registry `kind` tek kaynak. Bilinmeyen op = iptal yok. */

let mutateOps = new Set();
let knownOps = new Set();
let catalogLoaded = false;
let catalogSnapshot = [];

export function applyOpsCatalog(ops) {
  const nextMut = new Set();
  const nextKnown = new Set();
  const snap = [];
  let i = 0;
  while (ops && i < ops.length) {
    const row = ops[i];
    if (row && typeof row.op === "string") {
      nextKnown.add(row.op);
      const kind = row.kind === "read" ? "read" : "mutate";
      if (kind === "mutate") nextMut.add(row.op);
      snap.push({ op: row.op, kind });
    }
    i += 1;
  }
  mutateOps = nextMut;
  knownOps = nextKnown;
  catalogSnapshot = snap;
  catalogLoaded = true;
}

export function opsCatalogSnapshot() {
  return catalogSnapshot.slice();
}

export async function loadOpsCatalog(pageOrigin) {
  if (!pageOrigin) return;
  try {
    const response = await fetch(String(pageOrigin).replace(/\/$/, "") + "/ui/rpc/ops", {
      credentials: "same-origin",
    });
    if (!response.ok) return;
    const json = await response.json();
    if (json && Array.isArray(json.ops)) applyOpsCatalog(json.ops);
  } catch {
    /* katalog yoksa güvenli varsayılan: iptal yok */
  }
}

export function isMutateOp(op) {
  if (typeof op !== "string" || op.length === 0) return true;
  // Katalog yoksa guvenli varsayilan: iptal yok (mutate).
  if (!catalogLoaded) return true;
  if (!knownOps.has(op)) return true;
  return mutateOps.has(op);
}

export function isCancellableFetch(url, req) {
  let path = "";
  try {
    path = new URL(url).pathname;
  } catch {
    return false;
  }
  if (path === "/ui/upload" || path.indexOf("/ui/upload/") === 0) return false;
  const method = (req.method || "GET").toUpperCase();
  if (method === "GET" || method === "HEAD") return true;
  if ((path === "/ui/rpc" || path.endsWith("/ui/rpc")) && req.hasBody) {
    try {
      const text = typeof req.body === "string" ? req.body : new TextDecoder().decode(req.body);
      const op = JSON.parse(text).op;
      if (typeof op !== "string") return false;
      return !isMutateOp(op);
    } catch {
      return false;
    }
  }
  return false;
}

export function ensureIdempotency(bodyBytes) {
  let parsed;
  try {
    parsed = JSON.parse(new TextDecoder().decode(bodyBytes));
  } catch {
    return bodyBytes;
  }
  if (!parsed || typeof parsed.op !== "string") return bodyBytes;
  if (!isMutateOp(parsed.op)) return bodyBytes;
  if (typeof parsed.idem === "string" && parsed.idem.length > 0) return bodyBytes;
  const id =
    typeof crypto !== "undefined" && crypto.randomUUID
      ? crypto.randomUUID()
      : "idem-" + String(Date.now()) + "-" + String(Math.random()).slice(2);
  parsed.idem = id;
  return new TextEncoder().encode(JSON.stringify(parsed));
}
