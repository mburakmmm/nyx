// Nyx UI element factory.
export function elementFor(node) {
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
  if (node.kind === "box" || node.kind === "row" || node.kind === "column" || node.kind === "grid" || node.kind === "sidebar" || node.kind === "panel" || node.kind === "scaffold" || node.kind === "drawer" || node.kind === "list" || node.kind === "card" || node.kind === "spacer" || node.kind === "nav_rail" || node.kind === "bottom_bar" || node.kind === "split" || node.kind === "stack" || node.kind === "scroll" || node.kind === "layer" || node.kind === "pager" || node.kind === "page_bar" || node.kind === "vlist" || node.kind === "radios" || node.kind === "menu" || node.kind === "popover") {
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
