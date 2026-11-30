// Nyx UI protokol + patchTree ölçümü (Node, jsdom yok — saf parse).
import { performance } from "node:perf_hooks";
import { writeFileSync } from "node:fs";
import { escapeField, parseTree, splitFrames } from "../../ui/runtime/protocol.js";

function frame(n) {
  let out = "nyx-ui 1\n";
  out += "N root column - - - 0\n";
  let i = 0;
  while (i < n) {
    const id = "root/b" + i;
    out += "N " + id + " button " + escapeField("btn" + i) + " root click 0\n";
    out += "T " + id + " " + escapeField("t" + i) + "\n";
    i += 1;
  }
  out += ".\n";
  return out;
}

function bench(name, fn, rounds) {
  let i = 0;
  while (i < 3) {
    fn();
    i += 1;
  }
  const t0 = performance.now();
  i = 0;
  while (i < rounds) {
    fn();
    i += 1;
  }
  const ms = performance.now() - t0;
  return { name, rounds, ms: Number(ms.toFixed(2)), per: Number((ms / rounds).toFixed(4)) };
}

const small = frame(50);
const mid = frame(400);
const results = [
  bench("parseTree_50", () => parseTree(small), 200),
  bench("parseTree_400", () => parseTree(mid), 80),
  bench("splitFrames_8", () => splitFrames(small + small + small + small + small + small + small + small), 100),
];

const lines = ["# Nyx UI benchmark", "", "| iş | rounds | total_ms | per_ms |", "|---|---:|---:|---:|"];
let i = 0;
while (i < results.length) {
  const r = results[i];
  lines.push("| " + r.name + " | " + r.rounds + " | " + r.ms + " | " + r.per + " |");
  i += 1;
}
lines.push("");
lines.push("Tarih: " + new Date().toISOString());
lines.push("Not: DOM patchTree tarayıcıda ölçülür; burada protokol ayrıştırması.");
const body = lines.join("\n") + "\n";
writeFileSync(new URL("./RESULTS.md", import.meta.url), body);
console.log(body);
