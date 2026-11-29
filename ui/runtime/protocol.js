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
