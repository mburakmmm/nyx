// Faz 13 yardımcısı: Node `threads-ok` + isteğe bağlı Chromium (NYX_PLAYWRIGHT).
// Depo kökü: node examples/ui-spike/phase13-threads.mjs

import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { spawnSync } from "node:child_process";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const noxc = process.env.NOXC || path.join(process.env.HOME || "", ".nox-lang/bin/noxc");
const types = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".wasm": "application/wasm",
};

function buildThreads() {
  const r = spawnSync(noxc, [
    "build", "--target", "wasm32-freestanding-threads",
    "examples/ui/threads.nox", "-o", "examples/ui/threads.wasm",
  ], { cwd: root, encoding: "utf8" });
  if (r.status !== 0) throw new Error("derleme: " + (r.stderr || r.stdout));
}

function nodeThreadsOk() {
  const r = spawnSync(noxc, ["run", "--target", "wasm32-freestanding-threads", "examples/ui/threads.nox"], {
    cwd: root, encoding: "utf8",
  });
  const out = (r.stdout || "").trim();
  if (r.status !== 0 || out.indexOf("threads-ok") < 0) throw new Error("node threads: " + out + " " + (r.stderr || ""));
  return out;
}

function startServer() {
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      let rel = decodeURIComponent(new URL(req.url || "/", "http://x").pathname);
      if (rel === "/ui/threads.html") rel = "/examples/ui/threads.html";
      else if (rel === "/ui/threads.wasm") rel = "/examples/ui/threads.wasm";
      else if (rel.startsWith("/ui/spike/")) rel = "/examples/ui-spike/" + rel.slice(10);
      else if (rel.startsWith("/ui/styles/")) rel = rel;
      const file = path.join(root, rel.replace(/^\//, ""));
      if (!file.startsWith(root + path.sep) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) {
        res.writeHead(404).end("yok");
        return;
      }
      res.writeHead(200, {
        "content-type": types[path.extname(file)] || "application/octet-stream",
        "cross-origin-opener-policy": "same-origin",
        "cross-origin-embedder-policy": "require-corp",
        "cross-origin-resource-policy": "same-origin",
        "cache-control": "no-store",
      });
      fs.createReadStream(file).pipe(res);
    });
    server.listen(0, "127.0.0.1", () => resolve({ server, port: server.address().port }));
  });
}

async function chromiumCheck(port) {
  if (!process.env.NYX_PLAYWRIGHT) {
    console.log("chromium: atlandı (NYX_PLAYWRIGHT yok); manuel: COOP sunucu + /ui/threads.html");
    return null;
  }
  const playwright = await import(pathToFileURL(process.env.NYX_PLAYWRIGHT).href);
  const browser = await playwright.chromium.launch({ headless: true });
  try {
    const page = await browser.newPage();
    await page.goto("http://127.0.0.1:" + port + "/ui/threads.html", { waitUntil: "networkidle" });
    await page.waitForFunction(() => (document.querySelector("#out")?.textContent || "") !== "deneniyor", null, { timeout: 20000 });
    const out = await page.textContent("#out");
    const isolated = await page.evaluate(() => crossOriginIsolated);
    if (!isolated || !out || out.indexOf("threads-ok") < 0 || out.indexOf("kod 0") < 0) {
      throw new Error("chromium fail isolated=" + isolated + " out=" + out);
    }
    return out;
  } finally {
    await browser.close();
  }
}

const nodeOut = (() => { buildThreads(); return nodeThreadsOk(); })();
console.log("node:", nodeOut);
const { server, port } = await startServer();
try {
  const chromeOut = await chromiumCheck(port);
  if (chromeOut) console.log("chromium:", chromeOut);
  console.log("phase13-threads ok");
} finally {
  server.close();
}
