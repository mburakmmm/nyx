/** Büyük dosyalar için chunked upload (sabit üst sınırlı bellek dilimleri). */

const CHUNK = 256 * 1024;
const encoder = new TextEncoder();

async function rpc(origin, csrf, generation, payload, signal) {
  const headers = {
    "Content-Type": "application/json",
    "X-CSRF-Token": csrf || "",
  };
  const body = Object.assign({ generation: generation || 0 }, payload);
  if (!body.idem) {
    body.idem =
      typeof crypto !== "undefined" && crypto.randomUUID
        ? crypto.randomUUID()
        : "up-" + String(Date.now());
  }
  const response = await fetch(origin + "/ui/rpc", {
    method: "POST",
    headers,
    body: JSON.stringify(body),
    signal,
    credentials: "same-origin",
  });
  const text = await response.text();
  let json = {};
  try {
    json = JSON.parse(text);
  } catch {
    json = {};
  }
  return { status: response.status, json, raw: text };
}

function b64(bytes) {
  let bin = "";
  let i = 0;
  while (i < bytes.length) {
    bin += String.fromCharCode(bytes[i]);
    i += 1;
  }
  return btoa(bin);
}

/**
 * @returns {{ id: number, status: number, errorKind: number, headers: Uint8Array, body: Uint8Array }}
 */
export async function uploadFileChunked(pageOrigin, file, csrf, generation, reqId, signal) {
  const empty = new Uint8Array(0);
  const begin = await rpc(pageOrigin, csrf, generation, { op: "files.upload_begin", name: file.name }, signal);
  if (begin.status >= 400 || !begin.json || !begin.json.upload_id) {
    return {
      id: reqId,
      status: begin.status || 400,
      errorKind: -1,
      headers: empty,
      body: encoder.encode(begin.raw || "{\"ok\":false,\"error\":\"yukleme baslamadi\"}"),
    };
  }
  const uploadId = begin.json.upload_id;
  let offset = 0;
  while (offset < file.size) {
    const end = Math.min(offset + CHUNK, file.size);
    const slice = new Uint8Array(await file.slice(offset, end).arrayBuffer());
    const chunk = await rpc(
      pageOrigin,
      csrf,
      generation,
      {
        op: "files.upload_chunk",
        upload_id: uploadId,
        offset,
        content_b64: b64(slice),
      },
      signal
    );
    if (chunk.status >= 400 || (chunk.json && chunk.json.ok === false)) {
      return {
        id: reqId,
        status: chunk.status || 400,
        errorKind: -1,
        headers: empty,
        body: encoder.encode(chunk.raw || "{\"ok\":false,\"error\":\"parca hatali\"}"),
      };
    }
    offset = end;
  }
  const commit = await rpc(
    pageOrigin,
    csrf,
    generation,
    { op: "files.upload_commit", upload_id: uploadId },
    signal
  );
  return {
    id: reqId,
    status: commit.status,
    errorKind: -1,
    headers: empty,
    body: encoder.encode(commit.raw || ""),
  };
}
