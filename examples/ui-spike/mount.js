// Faz 1 telini DOM'a basar. Faz 2 aynı teli yamalar.
// innerHTML yok. Metin textContent, girdi value olur.

function unescapeField(value) {
  let out = "";
  let i = 0;
  while (i < value.length) {
    if (value[i] === "\\" && i + 1 < value.length) {
      const n = value[i + 1];
      if (n === "n") out += "\n";
      else if (n === "r") out += "\r";
      else if (n === "s") out += " ";
      else if (n === "\\") out += "\\";
      else if (n === "z") out += "";
      else throw new Error("bilinmeyen kaçış: \\" + n);
      i += 2;
    } else {
      out += value[i];
      i += 1;
    }
  }
  return out;
}

export function escapeField(value) {
  if (value.length === 0) return "\\z";
  let out = "";
  let i = 0;
  while (i < value.length) {
    const ch = value[i];
    if (ch === "\\") out += "\\\\";
    else if (ch === "\n") out += "\\n";
    else if (ch === "\r") out += "\\r";
    else if (ch === " ") out += "\\s";
    else out += ch;
    i += 1;
  }
  return out;
}

function token(value) {
  if (value === "-") return "";
  return unescapeField(value);
}

export function readHost(text) {
  const commands = [];
  const lines = text.split("\n");
  let i = 0;
  while (i < lines.length) {
    if (lines[i].startsWith("H ")) commands.push(lines[i].slice(2));
    i += 1;
  }
  return commands;
}

export function parseTree(text) {
  const lines = text.split("\n");
  if (lines.length === 0 || lines[0] !== "nyx-ui 1") {
    throw new Error("nyx ui protokolü uyumsuz");
  }
  const nodes = [];
  let ended = false;
  let i = 1;
  while (i < lines.length) {
    const line = lines[i];
    i += 1;
    if (line.length === 0) continue;
    if (line === ".") {
      ended = true;
      break;
    }
    const parts = line.split(" ");
    if (parts[0] === "H") continue;
    if (parts[0] === "N") {
      if (parts.length !== 7) throw new Error("N satırı bozuk");
      nodes.push({
        id: unescapeField(parts[1]),
        kind: parts[2],
        key: token(parts[3]),
        parent: token(parts[4]),
        event: token(parts[5]),
        level: Number(parts[6]),
        text: "",
      });
    } else if (parts[0] === "T") {
      if (parts.length !== 3) throw new Error("T satırı bozuk");
      const id = unescapeField(parts[1]);
      let found = false;
      let n = 0;
      while (n < nodes.length) {
        if (nodes[n].id === id) {
          nodes[n].text = unescapeField(parts[2]);
          found = true;
        }
        n += 1;
      }
      if (!found) throw new Error("metin düğümü yok: " + id);
    } else {
      throw new Error("bilinmeyen satır");
    }
  }
  if (!ended) throw new Error("nyx ui protokolü yarım");
  return nodes;
}

export const FRAME_LIMIT = 8;

export function splitFrames(text) {
  const frames = [];
  let buf = [];
  const lines = text.split("\n");
  let i = 0;
  while (i < lines.length) {
    const line = lines[i];
    i += 1;
    if (line.length === 0 && buf.length === 0) continue;
    buf.push(line);
    if (line === ".") {
      frames.push(buf.join("\n") + "\n");
      buf = [];
    }
  }
  const leftover = buf.join("\n").trim();
  if (leftover.length > 0) throw new Error(leftover);
  if (frames.length > FRAME_LIMIT) throw new Error("yeniden çizim sınırı");
  return frames;
}

function elementFor(node) {
  if (node.kind === "heading") {
    const level = node.level >= 1 && node.level <= 6 ? node.level : 1;
    return document.createElement("h" + String(level));
  }
  if (node.kind === "button") {
    const button = document.createElement("button");
    button.type = "button";
    const intents = ["primary", "ghost", "danger", "success"];
    button.dataset.nyxIntent = intents[node.level] || "primary";
    return button;
  }
  if (node.kind === "box" || node.kind === "row" || node.kind === "column" || node.kind === "grid" || node.kind === "sidebar" || node.kind === "panel" || node.kind === "scaffold" || node.kind === "drawer" || node.kind === "list" || node.kind === "card" || node.kind === "spacer" || node.kind === "nav_rail" || node.kind === "bottom_bar" || node.kind === "split" || node.kind === "stack" || node.kind === "scroll" || node.kind === "layer" || node.kind === "pager" || node.kind === "page_bar" || node.kind === "radios" || node.kind === "menu" || node.kind === "popover") {
    return document.createElement("div");
  }
  if (node.kind === "toggle") {
    const label = document.createElement("label");
    label.className = "nyx-toggle";
    const input = document.createElement("input");
    input.type = "checkbox";
    input.role = "switch";
    const cap = document.createElement("span");
    label.append(input, cap);
    return label;
  }
  if (node.kind === "radio") {
    const label = document.createElement("label");
    label.className = "nyx-radio";
    const input = document.createElement("input");
    input.type = "radio";
    const cap = document.createElement("span");
    label.append(input, cap);
    return label;
  }
  if (node.kind === "search") {
    const wrap = document.createElement("div");
    wrap.className = "nyx-search";
    const filter = document.createElement("input");
    filter.type = "search";
    filter.className = "nyx-input";
    filter.setAttribute("data-nyx-search", "1");
    const select = document.createElement("select");
    select.className = "nyx-select";
    wrap.append(filter, select);
    return wrap;
  }
  if (node.kind === "date") {
    const input = document.createElement("input");
    input.type = "date";
    return input;
  }
  if (node.kind === "menu_item") {
    const item = document.createElement("button");
    item.type = "button";
    item.setAttribute("role", "menuitem");
    return item;
  }
  if (node.kind === "tooltip") {
    const tip = document.createElement("span");
    tip.setAttribute("role", "tooltip");
    return tip;
  }
  if (node.kind === "skip") {
    const a = document.createElement("button");
    a.type = "button";
    a.className = "nyx-skip";
    return a;
  }
  if (node.kind === "breadcrumb") {
    const nav = document.createElement("nav");
    nav.setAttribute("aria-label", "breadcrumb");
    return nav;
  }
  if (node.kind === "crumb") {
    const crumb = document.createElement("button");
    crumb.type = "button";
    return crumb;
  }
  if (node.kind === "app_bar") {
    const bar = document.createElement("header");
    bar.setAttribute("role", "banner");
    const title = document.createElement("h1");
    const actions = document.createElement("div");
    actions.className = "nyx-app_bar-actions";
    bar.append(title, actions);
    return bar;
  }
  if (node.kind === "tile") {
    const tile = document.createElement("button");
    tile.type = "button";
    tile.setAttribute("role", "listitem");
    return tile;
  }
  if (node.kind === "divider") {
    const hr = document.createElement("hr");
    hr.setAttribute("role", "separator");
    return hr;
  }
  if (node.kind === "link") {
    const a = document.createElement("button");
    a.type = "button";
    a.className = "nyx-link";
    return a;
  }
  if (node.kind === "image") {
    const img = document.createElement("img");
    img.decoding = "async";
    img.loading = "lazy";
    return img;
  }
  if (node.kind === "wizard") {
    const el = document.createElement("div");
    el.setAttribute("role", "group");
    const progress = document.createElement("p");
    progress.className = "nyx-wizard-progress";
    progress.setAttribute("role", "status");
    const steps = document.createElement("div");
    steps.className = "nyx-wizard-steps";
    el.append(progress, steps);
    return el;
  }
  if (node.kind === "step") {
    const el = document.createElement("section");
    el.setAttribute("role", "region");
    const title = document.createElement("h2");
    const body = document.createElement("div");
    body.className = "nyx-step-body";
    el.append(title, body);
    return el;
  }
  if (node.kind === "tabs") {
    const list = document.createElement("div");
    list.setAttribute("role", "tablist");
    return list;
  }
  if (node.kind === "tab") {
    const tab = document.createElement("button");
    tab.type = "button";
    tab.setAttribute("role", "tab");
    return tab;
  }
  if (node.kind === "modal") {
    const dialog = document.createElement("div");
    dialog.setAttribute("role", "dialog");
    dialog.setAttribute("aria-modal", "true");
    return dialog;
  }
  if (node.kind === "text" || node.kind === "copy" || node.kind === "label" || node.kind === "error" || node.kind === "notice" || node.kind === "toast" || node.kind === "badge" || node.kind === "empty") {
    const el = node.kind === "text" || node.kind === "copy" || node.kind === "badge" ? document.createElement("span") : document.createElement(node.kind === "label" ? "label" : "p");
    if (node.kind === "error" || node.kind === "toast") el.setAttribute("role", node.level >= 2 ? "alert" : "status");
    if (node.kind === "notice" || node.kind === "toast") {
      const alert = node.level >= 2;
      el.setAttribute("role", alert ? "alert" : "status");
      el.dataset.nyxLevel = String(node.level);
    }
    if (node.kind === "empty") el.setAttribute("role", "status");
    if (node.kind === "copy") {
      const roles = ["body", "muted", "caption", "emphasis"];
      el.dataset.nyxRole = roles[node.level] || "body";
    }
    return el;
  }
  if (node.kind === "chip") {
    const chip = document.createElement("button");
    chip.type = "button";
    return chip;
  }
  if (node.kind === "skeleton") {
    const el = document.createElement("div");
    el.setAttribute("role", "status");
    el.setAttribute("aria-busy", node.level === 1 ? "true" : "false");
    const line = document.createElement("span");
    el.append(line);
    return el;
  }
  if (node.kind === "area") {
    const area = document.createElement("textarea");
    area.rows = 4;
    area.autocomplete = "off";
    return area;
  }
  if (node.kind === "input" || node.kind === "secret" || node.kind === "number" || node.kind === "file") {
    const input = document.createElement("input");
    input.type = node.kind === "secret" ? "password" : node.kind === "number" ? "number" : node.kind === "file" ? "file" : "text";
    if (node.kind !== "file") input.autocomplete = "off";
    if (node.kind === "number") input.inputMode = "numeric";
    return input;
  }
  if (node.kind === "select") return document.createElement("select");
  if (node.kind === "option") return document.createElement("option");
  if (node.kind === "check") {
    const wrap = document.createElement("label");
    const input = document.createElement("input");
    input.type = "checkbox";
    const caption = document.createElement("span");
    wrap.append(input, caption);
    return wrap;
  }
  if (node.kind === "table" || node.kind === "tr" || node.kind === "td" || node.kind === "bars" || node.kind === "bar") {
    const el = document.createElement("div");
    if (node.kind === "table") el.setAttribute("role", "table");
    if (node.kind === "tr") el.setAttribute("role", "row");
    if (node.kind === "td") {
      el.setAttribute("role", "cell");
      if (node.event.length > 0) {
        const button = document.createElement("button");
        button.type = "button";
        el.append(button);
      }
    }
    if (node.kind === "bar") {
      const fill = document.createElement("span");
      el.append(fill);
    }
    return el;
  }
  if (node.kind === "th") {
    const el = document.createElement("div");
    el.setAttribute("role", "columnheader");
    const button = document.createElement("button");
    button.type = "button";
    el.append(button);
    return el;
  }
  if (node.kind === "meter") {
    const el = document.createElement("div");
    el.setAttribute("role", "progressbar");
    el.setAttribute("aria-valuemin", "0");
    el.setAttribute("aria-valuemax", "100");
    const label = document.createElement("span");
    const fill = document.createElement("span");
    el.append(label, fill);
    return el;
  }
  if (node.kind === "status") {
    const el = document.createElement("p");
    el.setAttribute("role", "status");
    return el;
  }
  if (node.kind === "spark") {
    const el = document.createElement("figure");
    el.setAttribute("role", "img");
    const caption = document.createElement("figcaption");
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("viewBox", "0 0 100 32");
    svg.setAttribute("preserveAspectRatio", "none");
    const poly = document.createElementNS("http://www.w3.org/2000/svg", "polyline");
    poly.setAttribute("fill", "none");
    poly.setAttribute("stroke", "currentColor");
    poly.setAttribute("stroke-width", "2");
    svg.append(poly);
    const data = document.createElement("div");
    data.className = "nyx-spark-data";
    data.hidden = true;
    el.append(caption, svg, data);
    return el;
  }
  if (node.kind === "spark_point") {
    return document.createElement("span");
  }
  if (node.kind === "series") {
    const el = document.createElement("div");
    el.setAttribute("role", "list");
    const title = document.createElement("p");
    title.className = "nyx-series-title";
    const body = document.createElement("div");
    body.className = "nyx-series-body";
    el.append(title, body);
    return el;
  }
  if (node.kind === "series_point") {
    const el = document.createElement("div");
    el.setAttribute("role", "listitem");
    const label = document.createElement("span");
    label.className = "nyx-series-label";
    const track = document.createElement("span");
    track.className = "nyx-series-track";
    const fill = document.createElement("span");
    track.append(fill);
    el.append(label, track);
    return el;
  }
  throw new Error("bilinmeyen düğüm: " + node.kind);
}

function controlOf(el) {
  if (!el) return null;
  if (el.dataset.nyxKind === "check") return el.querySelector("input");
  return el;
}

function writeValue(el, text) {
  if (el.value === text) return;
  const focused = document.activeElement === el;
  const start = focused ? el.selectionStart || 0 : 0;
  const end = focused ? el.selectionEnd || 0 : 0;
  el.value = text;
  if (focused && el.setSelectionRange) {
    const max = text.length;
    el.setSelectionRange(Math.min(start, max), Math.min(end, max));
  }
}

function applyLayoutSpec(el, node) {
  const kinds = { box: 1, row: 1, column: 1, card: 1, split: 1, nav_rail: 1, bottom_bar: 1, stack: 1, scroll: 1, layer: 1 };
  if (!kinds[node.kind]) return false;
  if (!(node.text && node.text.startsWith("L:"))) {
    ["Pad", "Gap", "Align", "Justify", "Grow", "Surface", "Wrap", "Width", "Maxw", "Scroll"].forEach((k) => {
      el.removeAttribute("data-nyx-" + k.toLowerCase());
    });
    return true;
  }
  let parts = node.text.slice(2).split(",");
  if (parts.length === 6) parts = parts.concat(["nowrap", "fill", "none", "0"]);
  if (parts.length !== 10) return true;
  el.dataset.nyxPad = parts[0];
  el.dataset.nyxGap = parts[1];
  el.dataset.nyxAlign = parts[2];
  el.dataset.nyxJustify = parts[3];
  el.dataset.nyxGrow = parts[4];
  el.dataset.nyxSurface = parts[5];
  el.dataset.nyxWrap = parts[6];
  el.dataset.nyxWidth = parts[7];
  el.dataset.nyxMaxw = parts[8];
  el.dataset.nyxScroll = parts[9];
  if (node.kind === "layer") {
    const slots = ["base", "top", "center", "bottom"];
    el.dataset.nyxSlot = slots[node.level] || "base";
  }
  return true;
}

function syncElement(el, node) {
  el.className = "nyx-" + node.kind;
  el.setAttribute("data-nyx-id", node.id);
  el.dataset.nyxKind = node.kind;
  const eventTarget = (node.kind === "check" || node.kind === "toggle" || node.kind === "radio") ? el.querySelector("input") : (node.kind === "search") ? el.querySelector("select") : (node.kind === "th" || (node.kind === "td" && node.event.length > 0) || node.kind === "page_bar") ? (el.querySelector("button") || el) : el;
  if (node.kind === "page_bar") {
    /* children buttons carry events */
  } else if (node.kind !== "option" && node.kind !== "label" && node.kind !== "error" && node.kind !== "image" && node.kind !== "tooltip" && node.event.length > 0) {
    eventTarget.setAttribute("data-nyx-event", node.event);
  } else if (eventTarget !== el) {
    eventTarget.removeAttribute("data-nyx-event");
  } else {
    el.removeAttribute("data-nyx-event");
  }
  if (node.kind === "button") {
    const intents = ["primary", "ghost", "danger", "success"];
    el.dataset.nyxIntent = intents[node.level] || "primary";
  }
  if (node.kind === "file") {
    return;
  }
  if (node.kind === "notice" || node.kind === "toast") {
    el.dataset.nyxLevel = String(node.level);
    const alert = node.level >= 2;
    el.setAttribute("role", alert ? "alert" : "status");
    if (el.textContent !== node.text) el.textContent = node.text;
    return;
  }
  if (node.kind === "badge" || node.kind === "empty") {
    if (el.textContent !== node.text) el.textContent = node.text;
    return;
  }
  if (node.kind === "chip") {
    if (el.textContent !== node.text) el.textContent = node.text;
    el.setAttribute("aria-pressed", node.level === 1 ? "true" : "false");
    el.dataset.nyxSelected = node.level === 1 ? "1" : "0";
    return;
  }
  if (node.kind === "copy") {
    const roles = ["body", "muted", "caption", "emphasis"];
    el.dataset.nyxRole = roles[node.level] || "body";
    if (el.textContent !== node.text) el.textContent = node.text;
    return;
  }
  if (node.kind === "crumb") {
    if (el.textContent !== node.text) el.textContent = node.text;
    return;
  }
  if (applyLayoutSpec(el, node)) {
    if (node.kind === "nav_rail") el.setAttribute("role", "navigation");
    if (node.kind === "bottom_bar") el.setAttribute("role", "navigation");
    if (node.kind === "split") el.setAttribute("role", "group");
    return;
  }
  if (node.kind === "breadcrumb") {
    el.setAttribute("role", "navigation");
    return;
  }
  if (node.kind === "skeleton") {
    el.dataset.nyxKindSkeleton = String(node.level);
    el.setAttribute("aria-busy", node.level === 1 ? "true" : "false");
    const line = el.querySelector("span");
    const label = node.text.length > 0 ? node.text : (node.level === 1 ? "yükleniyor" : node.level === 2 ? "hata" : "boş");
    if (line && line.textContent !== label) line.textContent = label;
    return;
  }
  if (node.kind === "input" || node.kind === "secret" || node.kind === "number" || node.kind === "area") {
    writeValue(el, node.text);
    return;
  }
  if (node.kind === "td" && node.event.length > 0) {
    const button = el.querySelector("button");
    if (button && button.textContent !== node.text) button.textContent = node.text;
    return;
  }
  if (node.kind === "select") return;
  if (node.kind === "option") {
    el.value = node.event;
    if (el.textContent !== node.text) el.textContent = node.text;
    return;
  }
  if (node.kind === "check" || node.kind === "toggle") {
    const input = el.querySelector("input");
    const caption = el.querySelector("span");
    input.checked = node.level === 1;
    if (node.kind === "toggle") input.setAttribute("role", "switch");
    if (caption.textContent !== node.text) caption.textContent = node.text;
    return;
  }
  if (node.kind === "radio") {
    const input = el.querySelector("input");
    const caption = el.querySelector("span");
    const cut = node.text.indexOf("|");
    const value = cut >= 0 ? node.text.slice(0, cut) : node.text;
    const label = cut >= 0 ? node.text.slice(cut + 1) : node.text;
    input.value = value;
    input.name = node.event;
    input.checked = node.level === 1;
    if (caption.textContent !== label) caption.textContent = label;
    return;
  }
  if (node.kind === "search") {
    const filter = el.querySelector("input[data-nyx-search]");
    const select = el.querySelector("select");
    const parts = node.text.split("\n");
    const query = parts[0] || "";
    const value = parts[1] || "";
    if (filter && filter.value !== query) filter.value = query;
    if (select) {
      select.setAttribute("data-nyx-event", node.event);
      if (filter) filter.setAttribute("data-nyx-event", node.event + "_q");
      select.value = value;
      const opts = [...select.options];
      let i = 0;
      while (i < opts.length) {
        const opt = opts[i];
        const hay = (opt.textContent || "").toLowerCase();
        opt.hidden = query.length > 0 && hay.indexOf(query.toLowerCase()) < 0;
        i += 1;
      }
    }
    return;
  }
  if (node.kind === "date") {
    writeValue(el, node.text);
    return;
  }
  if (node.kind === "menu" || node.kind === "popover") {
    const open = node.level === 1;
    el.dataset.nyxOpen = open ? "1" : "0";
    if (open) el.removeAttribute("hidden");
    else el.setAttribute("hidden", "");
    if (node.kind === "menu") el.setAttribute("role", "menu");
    return;
  }
  if (node.kind === "menu_item") {
    if (el.textContent !== node.text) el.textContent = node.text;
    return;
  }
  if (node.kind === "tooltip") {
    if (el.textContent !== node.text) el.textContent = node.text;
    return;
  }
  if (node.kind === "pager") {
    el.setAttribute("role", "list");
    el.dataset.nyxPager = node.text;
    return;
  }
  if (node.kind === "page_bar") {
    el.dataset.nyxPager = node.text;
    const bits = node.text.split(",");
    const page = parseInt(bits[0] || "1", 10);
    const size = parseInt(bits[1] || "10", 10);
    const total = parseInt(bits[2] || "0", 10);
    const pages = Math.max(1, Math.ceil(total / Math.max(size, 1)));
    el.setAttribute("aria-label", "sayfa " + String(page) + " / " + String(pages));
    return;
  }
  if (node.kind === "skip") {
    if (el.textContent !== node.text) el.textContent = node.text;
    el.dataset.nyxTarget = node.event;
    return;
  }
  if (node.kind === "radios") {
    el.setAttribute("role", "radiogroup");
    return;
  }
  if (node.kind === "th") {
    const button = el.querySelector("button");
    if (button.textContent !== node.text) button.textContent = node.text;
    const sort = node.level === 1 ? "ascending" : node.level === 2 ? "descending" : "none";
    el.setAttribute("aria-sort", sort);
    return;
  }
  if (node.kind === "app_bar") {
    const title = el.querySelector("h1");
    if (title && title.textContent !== node.text) title.textContent = node.text;
    return;
  }
  if (node.kind === "drawer") {
    const open = node.level === 1;
    el.dataset.nyxOpen = open ? "1" : "0";
    if (open) el.removeAttribute("hidden");
    else el.setAttribute("hidden", "");
    el.setAttribute("role", "navigation");
    return;
  }
  if (node.kind === "list") {
    el.setAttribute("role", "list");
    return;
  }
  if (node.kind === "tile" || node.kind === "link") {
    if (el.textContent !== node.text) el.textContent = node.text;
    return;
  }
  if (node.kind === "image") {
    if (el.getAttribute("src") !== node.event) el.setAttribute("src", node.event);
    if (el.getAttribute("alt") !== node.text) el.setAttribute("alt", node.text);
    return;
  }
  if (node.kind === "spacer") {
    el.style.minHeight = String(node.level) + "rem";
    el.setAttribute("aria-hidden", "true");
    return;
  }
  if (node.kind === "divider") {
    return;
  }
  if (node.kind === "wizard") {
    const progress = el.querySelector(".nyx-wizard-progress");
    const total = parseInt(node.text, 10) || 1;
    const label = "Adım " + String(node.level + 1) + " / " + String(total);
    if (progress && progress.textContent !== label) progress.textContent = label;
    el.dataset.nyxStep = String(node.level);
    return;
  }
  if (node.kind === "step") {
    const title = el.querySelector("h2");
    if (title && title.textContent !== node.text) title.textContent = node.text;
    return;
  }
  if (node.kind === "meter") {
    const amount = node.level < 0 ? 0 : node.level > 100 ? 100 : node.level;
    el.setAttribute("aria-valuenow", String(amount));
    el.setAttribute("aria-label", node.text);
    const label = el.querySelector("span");
    const fill = el.querySelectorAll("span")[1];
    if (label.textContent !== node.text) label.textContent = node.text;
    fill.style.width = String(amount) + "%";
    return;
  }
  if (node.kind === "bar") {
    const amount = node.level < 0 ? 0 : node.level > 100 ? 100 : node.level;
    el.setAttribute("aria-label", node.text);
    const fill = el.querySelector("span");
    fill.style.width = String(amount) + "%";
    fill.textContent = node.text;
    return;
  }
  if (node.kind === "spark") {
    el.setAttribute("aria-label", node.text);
    const caption = el.querySelector("figcaption");
    if (caption && caption.textContent !== node.text) caption.textContent = node.text;
    return;
  }
  if (node.kind === "spark_point") {
    el.hidden = true;
    el.dataset.nyxAmount = String(node.level);
    return;
  }
  if (node.kind === "series") {
    const title = el.querySelector(".nyx-series-title");
    if (title && title.textContent !== node.text) title.textContent = node.text;
    return;
  }
  if (node.kind === "series_point") {
    const amount = node.level < 0 ? 0 : node.level > 100 ? 100 : node.level;
    const label = el.querySelector(".nyx-series-label");
    const fill = el.querySelector(".nyx-series-track > span");
    if (label && label.textContent !== node.text) label.textContent = node.text;
    if (fill) fill.style.width = String(amount) + "%";
    el.setAttribute("aria-label", node.text + " " + String(amount));
    return;
  }
  if (node.kind === "grid") el.style.setProperty("--nyx-cols", String(node.level > 0 ? node.level : 1));
  if (node.kind === "tab") el.setAttribute("aria-selected", "false");
  if (node.kind === "panel") el.setAttribute("role", "tabpanel");
  if (node.kind === "modal") {
    const open = node.level === 1;
    const was = el.dataset.nyxOpen === "1";
    el.dataset.nyxOpen = open ? "1" : "0";
    if (open) el.removeAttribute("hidden");
    else el.setAttribute("hidden", "");
    el.dataset.nyxFocus = open && !was ? "open" : !open && was ? "close" : "";
  }
  if (node.kind === "box" || node.kind === "row" || node.kind === "column" || node.kind === "grid" || node.kind === "sidebar" || node.kind === "tabs" || node.kind === "panel" || node.kind === "modal" || node.kind === "table" || node.kind === "tr" || node.kind === "bars" || node.kind === "scaffold" || node.kind === "card" || node.kind === "list" || node.kind === "wizard" || node.kind === "spark" || node.kind === "series" || node.kind === "nav_rail" || node.kind === "bottom_bar" || node.kind === "breadcrumb" || node.kind === "split" || node.kind === "stack" || node.kind === "scroll" || node.kind === "layer" || node.kind === "radios" || node.kind === "menu" || node.kind === "popover" || node.kind === "pager" || node.kind === "page_bar") {
    return;
  }
  if (el.textContent !== node.text) el.textContent = node.text;
}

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
