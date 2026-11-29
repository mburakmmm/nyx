import assert from "node:assert/strict";
import { isCancellableFetch } from "../../ui/runtime/session.js";

const enc = new TextEncoder();

function req(method, bodyObj) {
  const body = bodyObj ? enc.encode(JSON.stringify(bodyObj)) : new Uint8Array(0);
  return { method, hasBody: !!bodyObj, body, headers: "" };
}

assert.equal(isCancellableFetch("http://localhost/ui/session", req("GET")), true);
assert.equal(isCancellableFetch("http://localhost/ui/rpc", req("POST", { op: "notes.list", generation: 1 })), true);
assert.equal(isCancellableFetch("http://localhost/ui/rpc", req("POST", { op: "notes.create", generation: 1 })), false);
assert.equal(isCancellableFetch("http://localhost/ui/upload", req("POST", { op: "files.upload" })), false);
assert.equal(isCancellableFetch("http://localhost/ui/upload/stream", req("POST", {})), false);
console.log("cancel_policy_test ok");
