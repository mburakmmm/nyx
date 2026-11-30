/** Read ops iptal edilebilir; mutation olay kuyruğuyla iptal edilmez. */

export const MUTATE_OPS = new Set([
  "session.login",
  "session.logout",
  "notes.create",
  "notes.delete",
  "posts.create",
  "posts.delete",
  "files.upload",
  "files.upload_begin",
  "files.upload_chunk",
  "files.upload_commit",
]);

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
      if (typeof op === "string" && MUTATE_OPS.has(op)) return false;
      return true;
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
  if (!MUTATE_OPS.has(parsed.op)) return bodyBytes;
  if (typeof parsed.idem === "string" && parsed.idem.length > 0) return bodyBytes;
  const id =
    typeof crypto !== "undefined" && crypto.randomUUID
      ? crypto.randomUUID()
      : "idem-" + String(Date.now()) + "-" + String(Math.random()).slice(2);
  parsed.idem = id;
  return new TextEncoder().encode(JSON.stringify(parsed));
}
