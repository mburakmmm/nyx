// Nyx UI element sync / layout.
export function controlOf(el) {
  if (!el) return null;
  if (el.dataset.nyxKind === "check") return el.querySelector("input");
  return el;
}

export function writeValue(el, text) {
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

export function applyLayoutSpec(el, node) {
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

export function syncElement(el, node) {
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
  if (node.kind === "vlist") {
    el.setAttribute("role", "list");
    if (node.event) el.setAttribute("data-nyx-event", node.event);
    const bits = node.text.split(",");
    const start = Math.max(0, parseInt(bits[0] || "0", 10) || 0);
    const size = Math.max(1, parseInt(bits[1] || "10", 10) || 10);
    const total = Math.max(0, parseInt(bits[2] || "0", 10) || 0);
    const row = Math.max(1, parseInt(bits[3] || "28", 10) || 28);
    el.dataset.nyxVlist = node.text;
    el.dataset.nyxRow = String(row);
    el.dataset.nyxStart = String(start);
    el.dataset.nyxTotal = String(total);
    el.style.setProperty("--nyx-vlist-row", row + "px");
    el.style.paddingTop = String(start * row) + "px";
    const shown = Math.min(size, Math.max(0, total - start));
    el.style.paddingBottom = String(Math.max(0, total - start - shown) * row) + "px";
    el.style.maxHeight = String(size * row) + "px";
    el.setAttribute("aria-label", "liste " + String(start + 1) + "–" + String(start + shown) + " / " + String(total));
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
  if (node.kind === "box" || node.kind === "row" || node.kind === "column" || node.kind === "grid" || node.kind === "sidebar" || node.kind === "tabs" || node.kind === "panel" || node.kind === "modal" || node.kind === "table" || node.kind === "tr" || node.kind === "bars" || node.kind === "scaffold" || node.kind === "card" || node.kind === "list" || node.kind === "wizard" || node.kind === "spark" || node.kind === "series" || node.kind === "nav_rail" || node.kind === "bottom_bar" || node.kind === "breadcrumb" || node.kind === "split" || node.kind === "stack" || node.kind === "scroll" || node.kind === "layer" || node.kind === "radios" || node.kind === "menu" || node.kind === "popover" || node.kind === "pager" || node.kind === "page_bar" || node.kind === "vlist") {
    return;
  }
  if (el.textContent !== node.text) el.textContent = node.text;
}
