// Nyx UI tree patch.
import { parseTree } from "./protocol.js";
import { elementFor } from "./elements.js";
import { syncElement, controlOf } from "./sync.js";

function linkControls(parent, nodes, byId) {
  const marked = parent.querySelectorAll("[aria-invalid]");
  let m = 0;
  while (m < marked.length) {
    marked[m].removeAttribute("aria-invalid");
    marked[m].removeAttribute("aria-describedby");
    m += 1;
  }
  const byEvent = new Map();
  let i = 0;
  while (i < nodes.length) {
    const node = nodes[i];
    if (node.kind !== "label" && node.kind !== "error" && node.kind !== "option" && node.kind !== "image" && node.event.length > 0) {
      byEvent.set(node.event, node);
    }
    i += 1;
  }
  i = 0;
  while (i < nodes.length) {
    const node = nodes[i];
    const controlNode = byEvent.get(node.event);
    const control = controlNode ? controlOf(byId.get(controlNode.id)) : null;
    if ((node.kind === "label" || node.kind === "error") && control) {
      if (!control.id) control.id = controlNode.id;
      const self = byId.get(node.id);
      if (node.kind === "label") self.htmlFor = control.id;
      else {
        self.id = node.id;
        control.setAttribute("aria-invalid", "true");
        control.setAttribute("aria-describedby", node.id);
      }
    }
    i += 1;
  }
  i = 0;
  while (i < nodes.length) {
    const node = nodes[i];
    if (node.kind === "tabs") {
      const tabs = [];
      const panels = [];
      let c = 0;
      while (c < nodes.length) {
        if (nodes[c].parent === node.id && nodes[c].kind === "tab") tabs.push(nodes[c]);
        if (nodes[c].parent === node.id && nodes[c].kind === "panel") panels.push(nodes[c]);
        c += 1;
      }
      let t = 0;
      while (t < tabs.length) {
        const tab = byId.get(tabs[t].id);
        const selected = t === node.level;
        tab.setAttribute("aria-selected", selected ? "true" : "false");
        tab.tabIndex = selected ? 0 : -1;
        t += 1;
      }
      let p = 0;
      while (p < panels.length) {
        const panel = byId.get(panels[p].id);
        if (p === node.level) panel.removeAttribute("hidden");
        else panel.setAttribute("hidden", "");
        if (tabs[p]) panel.setAttribute("aria-labelledby", tabs[p].id);
        p += 1;
      }
    }
    if (node.kind === "sidebar") {
      const kids = [];
      let c = 0;
      while (c < nodes.length) {
        if (nodes[c].parent === node.id) kids.push(byId.get(nodes[c].id));
        c += 1;
      }
      if (kids[0]) kids[0].setAttribute("role", "navigation");
      if (kids[1]) kids[1].setAttribute("role", "main");
    }
    if (node.kind === "select") {
      const select = byId.get(node.id);
      if (select.value !== node.text) select.value = node.text;
    }
    if (node.kind === "modal") {
      const dialog = byId.get(node.id);
      const heading = dialog.querySelector("h1, h2, h3, h4, h5, h6");
      if (heading) {
        if (!heading.id) heading.id = node.id + "-title";
        dialog.setAttribute("aria-labelledby", heading.id);
      }
      dialog.dataset.nyxTrap = dialog.dataset.nyxOpen === "1" ? "1" : "0";
      if (dialog.dataset.nyxFocus === "open") {
        const focusable = dialog.querySelector("button, [href], input, select, textarea, [tabindex]:not([tabindex='-1'])");
        if (focusable) focusable.focus();
      }
      if (dialog.dataset.nyxFocus === "close") {
        const back = parent.querySelector("[data-nyx-event='save']");
        if (back) back.focus();
      }
      dialog.dataset.nyxFocus = "";
    }
    if (node.kind === "wizard") {
      const wizard = byId.get(node.id);
      const steps = [];
      let c = 0;
      while (c < nodes.length) {
        if (nodes[c].parent === node.id && nodes[c].kind === "step") steps.push(nodes[c]);
        c += 1;
      }
      let s = 0;
      while (s < steps.length) {
        const panel = byId.get(steps[s].id);
        if (s === node.level) panel.removeAttribute("hidden");
        else panel.setAttribute("hidden", "");
        s += 1;
      }
    }
    if (node.kind === "spark") {
      const spark = byId.get(node.id);
      const poly = spark.querySelector("polyline");
      const pts = [];
      let c = 0;
      while (c < nodes.length) {
        if (nodes[c].parent === node.id && nodes[c].kind === "spark_point") pts.push(nodes[c]);
        c += 1;
      }
      const n = pts.length;
      let d = "";
      let p = 0;
      while (p < n) {
        const x = n <= 1 ? 0 : (p * 100) / (n - 1);
        const y = 32 - (pts[p].level * 30) / 100;
        d += (p === 0 ? "" : " ") + String(x) + "," + String(y);
        p += 1;
      }
      if (poly) poly.setAttribute("points", d);
    }
    i += 1;
  }
}

function placeChildren(host, desired) {
  let i = 0;
  while (i < desired.length) {
    if (host.children[i] !== desired[i]) host.insertBefore(desired[i], host.children[i] || null);
    i += 1;
  }
  while (host.children.length > desired.length) host.removeChild(host.lastElementChild);
}

export function patchTree(parent, text, live) {
  const nodes = parseTree(text);
  const next = new Set();
  let i = 0;
  while (i < nodes.length) {
    next.add(nodes[i].id);
    i += 1;
  }
  for (const [id, el] of live) {
    if (!next.has(id)) {
      el.remove();
      live.delete(id);
    }
  }
  const byId = new Map();
  i = 0;
  while (i < nodes.length) {
    const node = nodes[i];
    let el = live.get(node.id) || null;
    if (el && el.dataset.nyxKind !== node.kind) {
      el.remove();
      live.delete(node.id);
      el = null;
    }
    if (!el) {
      el = elementFor(node);
      el.dataset.nyxKind = node.kind;
      live.set(node.id, el);
    }
    syncElement(el, node);
    byId.set(node.id, el);
    i += 1;
  }
  const groups = new Map();
  i = 0;
  while (i < nodes.length) {
    const node = nodes[i];
    const key = node.parent;
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(byId.get(node.id));
    i += 1;
  }
  for (const [parentId, desired] of groups) {
    const owner = parentId.length === 0 ? parent : byId.get(parentId);
    if (!owner) throw new Error("ebeveyn yok: " + parentId);
    let host = owner;
    const kind = owner.dataset ? owner.dataset.nyxKind : "";
    if (kind === "app_bar") host = owner.querySelector(".nyx-app_bar-actions") || owner;
    else if (kind === "wizard") host = owner.querySelector(".nyx-wizard-steps") || owner;
    else if (kind === "step") host = owner.querySelector(".nyx-step-body") || owner;
    else if (kind === "spark") host = owner.querySelector(".nyx-spark-data") || owner;
    else if (kind === "series") host = owner.querySelector(".nyx-series-body") || owner;
    else if (kind === "search") host = owner.querySelector("select") || owner;
    placeChildren(host, desired);
  }
  linkControls(parent, nodes, byId);
  return nodes.length;
}

const lives = new WeakMap();

export function mountTree(text, parent) {
  let live = lives.get(parent);
  if (!live) {
    live = new Map();
    lives.set(parent, live);
  }
  return patchTree(parent, text, live);
}
