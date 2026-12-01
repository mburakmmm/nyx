// Minimal DOM stub + patchTree ölçümü (harici bağımlılık yok).
import { performance } from "node:perf_hooks";
import { writeFileSync, readFileSync } from "node:fs";
import { escapeField } from "../../ui/runtime/protocol.js";
import { patchTree } from "../../ui/runtime/tree.js";

function makeNode(tag) {
  const attrs = new Map();
  const kids = [];
  const node = {
    tagName: String(tag).toUpperCase(),
    childNodes: kids,
    get children() {
      return kids;
    },
    style: {},
    dataset: {},
    className: "",
    textContent: "",
    value: "",
    checked: false,
    type: "",
    id: "",
    tabIndex: 0,
    parentNode: null,
    insertBefore(newNode, ref) {
      if (!newNode) return newNode;
      newNode.parentNode = node;
      if (!ref) {
        kids.push(newNode);
        return newNode;
      }
      const at = kids.indexOf(ref);
      if (at < 0) kids.push(newNode);
      else kids.splice(at, 0, newNode);
      return newNode;
    },
    removeChild(child) {
      const at = kids.indexOf(child);
      if (at >= 0) kids.splice(at, 1);
      return child;
    },
    setAttribute(k, v) {
      attrs.set(String(k).toLowerCase(), String(v));
    },
    getAttribute(k) {
      return attrs.has(String(k).toLowerCase()) ? attrs.get(String(k).toLowerCase()) : null;
    },
    removeAttribute(k) {
      attrs.delete(String(k).toLowerCase());
    },
    hasAttribute(k) {
      return attrs.has(String(k).toLowerCase());
    },
    append(...nodes) {
      for (const n of nodes) {
        if (!n) continue;
        n.parentNode = node;
        kids.push(n);
      }
    },
    replaceChildren(...nodes) {
      kids.length = 0;
      node.append(...nodes);
    },
    querySelector() {
      return null;
    },
    querySelectorAll() {
      return [];
    },
    closest() {
      return null;
    },
    focus() {},
    blur() {},
  };
  return node;
}

globalThis.document = {
  createElement(tag) {
    return makeNode(tag);
  },
  createTextNode(text) {
    const n = makeNode("#text");
    n.textContent = String(text);
    return n;
  },
  activeElement: null,
};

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
  while (i < 2) {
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

const mid = frame(200);
const results = [
  bench("patchTree_200_cold", () => {
    const root = makeNode("div");
    patchTree(root, mid, new Map());
  }, 40),
  bench("patchTree_200_hot", () => {
    const root = makeNode("div");
    const live = new Map();
    patchTree(root, mid, live);
    patchTree(root, mid, live);
  }, 40),
];

const outPath = new URL("./RESULTS.md", import.meta.url);
let prior = "";
try {
  prior = readFileSync(outPath, "utf8");
} catch {
  prior = "# Nyx UI benchmark\n";
}
const lines = ["## DOM patchTree", "", "| iş | rounds | total_ms | per_ms |", "|---|---:|---:|---:|"];
let i = 0;
while (i < results.length) {
  const r = results[i];
  lines.push("| " + r.name + " | " + r.rounds + " | " + r.ms + " | " + r.per + " |");
  i += 1;
}
lines.push("");
lines.push("Tarih: " + new Date().toISOString());
lines.push("Not: stub DOM; tarayıcı layout/paint yok.");
const block = lines.join("\n").trimEnd() + "\n";
const marker = "## DOM patchTree";
let next = prior;
if (prior.includes(marker)) {
  next = prior.replace(/## DOM patchTree[\s\S]*?(?=\n## |$)/, block.trimEnd() + "\n\n");
} else {
  next = prior.trimEnd() + "\n\n" + block;
}
writeFileSync(outPath, next.endsWith("\n") ? next : next + "\n");
console.log(block);