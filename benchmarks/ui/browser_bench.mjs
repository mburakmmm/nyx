// Gerçek Chromium'da patchTree ölçümü (Playwright).
import { createServer } from "node:http";
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { extname, join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { chromium } from "playwright";
import { escapeField } from "../../ui/runtime/protocol.js";

const root = resolve(join(import.meta.dirname, "../.."));

const mime = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json",
  ".wasm": "application/wasm",
  ".svg": "image/svg+xml",
};

function frame(n) {
  const lines = ["nyx-ui 1", "N root scaffold root - - 0"];
  let i = 0;
  while (i < n) {
    const id = "root/r" + String(i);
    lines.push("N " + id + " text r" + String(i) + " root - 0");
    lines.push("T " + id + " " + escapeField("satır " + String(i)));
    i += 1;
  }
  lines.push(".");
  return lines.join("\n");
}

const benchHtml = `<!DOCTYPE html>
<html lang="tr"><head><meta charset="utf-8"><title>nyx browser bench</title></head>
<body>
<div id="app"></div>
<script type="module">
import { patchTree } from "/ui/runtime/tree.js";
const paint = () => new Promise((resolve) => {
  requestAnimationFrame(() => requestAnimationFrame(resolve));
});
window.__nyxBench = async (wire, rounds) => {
  const parent = document.getElementById("app");
  const live = new Map();
  const alt = wire.replace("satır 0", "satır 0x").replace("satır 1", "satır 1x");
  const warm = performance.now();
  patchTree(parent, wire, live);
  const warmCpu = performance.now() - warm;
  await paint();
  const warmFrame = performance.now() - warm;
  let cpu = 0;
  let frame = 0;
  let r = 0;
  while (r < rounds) {
    const t0 = performance.now();
    patchTree(parent, r % 2 === 0 ? alt : wire, live);
    const t1 = performance.now();
    cpu += t1 - t0;
    await paint();
    frame += performance.now() - t0;
    r += 1;
  }
  return {
    warm_cpu_ms: warmCpu,
    warm_frame_ms: warmFrame,
    cpu_ms: cpu,
    frame_ms: frame,
    cpu_per_ms: cpu / rounds,
    frame_per_ms: frame / rounds,
    rounds,
  };
};
</script>
</body></html>
`;

function serve() {
  return new Promise((resolveServer) => {
    const server = createServer((req, res) => {
      if (req.url === "/bench.html") {
        res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
        res.end(benchHtml);
        return;
      }
      const rel = decodeURIComponent((req.url || "/").split("?")[0]);
      const path = join(root, rel);
      if (!path.startsWith(root) || !existsSync(path)) {
        res.writeHead(404);
        res.end("missing");
        return;
      }
      const type = mime[extname(path)] || "application/octet-stream";
      res.writeHead(200, { "Content-Type": type });
      res.end(readFileSync(path));
    });
    server.listen(0, "127.0.0.1", () => {
      const { port } = server.address();
      resolveServer({ server, port });
    });
  });
}

const rounds = 40;
const wire = frame(200);
const { server, port } = await serve();
// Önce paket Chromium; yoksa sistem Chrome (CI/dev makinesi).
let browser;
try {
  browser = await chromium.launch({ headless: true });
} catch (error) {
  browser = await chromium.launch({ channel: "chrome", headless: true });
}
try {
  const page = await browser.newPage();
  await page.goto("http://127.0.0.1:" + String(port) + "/bench.html", { waitUntil: "networkidle" });
  const result = await page.evaluate(async ({ wire, rounds }) => window.__nyxBench(wire, rounds), { wire, rounds });
  const stamp = new Date().toISOString();
  const rows = [
    "| iş | rounds | total_ms | per_ms |",
    "|---|---:|---:|---:|",
    `| patchTree_200_cpu | ${result.rounds} | ${result.cpu_ms.toFixed(2)} | ${result.cpu_per_ms.toFixed(4)} |`,
    `| patchTree_200_frame | ${result.rounds} | ${result.frame_ms.toFixed(2)} | ${result.frame_per_ms.toFixed(4)} |`,
    `| patchTree_200_cpu_warm | 1 | ${result.warm_cpu_ms.toFixed(2)} | ${result.warm_cpu_ms.toFixed(4)} |`,
    `| patchTree_200_frame_warm | 1 | ${result.warm_frame_ms.toFixed(2)} | ${result.warm_frame_ms.toFixed(4)} |`,
    "",
    "Tarih: " + stamp,
    "Not: cpu = yalniz patchTree; frame = patch + iki animation frame. 60 Hz'de frame ~33 ms bekler.",
  ].join("\n");
  const outPath = join(import.meta.dirname, "RESULTS.md");
  let prev = "";
  if (existsSync(outPath)) prev = readFileSync(outPath, "utf8");
  const marker = "## Browser patchTree";
  const block = marker + "\n\n" + rows + "\n";
  if (prev.includes(marker)) {
    prev = prev.replace(/## Browser patchTree[\s\S]*?(?=\n## |$)/, block.trimEnd() + "\n\n");
    writeFileSync(outPath, prev);
  } else {
    writeFileSync(outPath, prev.trimEnd() + "\n\n" + block);
  }
  console.log(rows);
} finally {
  await browser.close();
  server.close();
}
