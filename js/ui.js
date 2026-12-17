// Small DOM helpers shared by every screen.

export function el(tag, attrs = {}, ...children) {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs || {})) {
    if (v == null || v === false) continue;
    if (k === "class") node.className = v;
    else if (k === "html") node.innerHTML = v;
    else if (k.startsWith("on") && typeof v === "function") node.addEventListener(k.slice(2).toLowerCase(), v);
    else node.setAttribute(k, v === true ? "" : v);
  }
  for (const c of children.flat()) {
    if (c == null || c === false) continue;
    node.append(c instanceof Node ? c : document.createTextNode(String(c)));
  }
  return node;
}

export function esc(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

// ---- Python highlighting for read-only code blocks
const KW = /\b(class|def|return|if|elif|else|for|while|in|not|and|or|is|None|True|False|self|super|import|from|as|pass|raise|try|except|finally|with|lambda|yield|break|continue|global|del|assert)\b/g;
export function highlight(code) {
  const out = [];
  const re = /("""[\s\S]*?"""|'''[\s\S]*?'''|f?"(?:[^"\\\n]|\\.)*"|f?'(?:[^'\\\n]|\\.)*'|#[^\n]*|@\w+|\b\d+(?:\.\d+)?\b)/g;
  let last = 0, m;
  const plain = (t) => esc(t)
    .replace(KW, '<span class="tk-kw">$1</span>')
    .replace(/\b(print|len|isinstance|issubclass|str|int|float|list|dict|range|sum|max|min|sorted|property|staticmethod|classmethod|abstractmethod|super|type|hasattr|getattr|setattr)\b(?=\()/g, '<span class="tk-fn">$1</span>')
    .replace(/(def|class)<\/span> (\w+)/g, '$1</span> <span class="tk-name">$2</span>');
  while ((m = re.exec(code))) {
    out.push(plain(code.slice(last, m.index)));
    const t = m[0];
    const cls = t.startsWith("#") ? "tk-com" : t.startsWith("@") ? "tk-deco" : /^\d/.test(t) ? "tk-num" : "tk-str";
    out.push(`<span class="${cls}">${esc(t)}</span>`);
    last = m.index + t.length;
  }
  out.push(plain(code.slice(last)));
  return out.join("");
}

// ---- tiny markdown: paragraphs, lists, code blocks, `code`, **bold**, *italic*, > tip
function inline(s) {
  return esc(s)
    .replace(/`([^`]+)`/g, "<code>$1</code>")
    .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
    .replace(/\*([^*]+)\*/g, "<em>$1</em>");
}
export function md(text) {
  // Content is written in String.raw templates, where a backtick has to be typed as \`.
  const lines = text.replace(/\r/g, "").replace(/\\`/g, "`").split("\n");
  const html = [];
  let i = 0;
  while (i < lines.length) {
    const line = lines[i];
    if (line.startsWith("```")) {
      const buf = [];
      i++;
      while (i < lines.length && !lines[i].startsWith("```")) buf.push(lines[i++]);
      i++;
      html.push(`<pre class="code">${highlight(buf.join("\n"))}</pre>`);
    } else if (/^\s*[-*] /.test(line)) {
      const items = [];
      while (i < lines.length && /^\s*[-*] /.test(lines[i])) items.push(`<li>${inline(lines[i++].replace(/^\s*[-*] /, ""))}</li>`);
      html.push(`<ul>${items.join("")}</ul>`);
    } else if (/^\d+\. /.test(line)) {
      const items = [];
      while (i < lines.length && /^\d+\. /.test(lines[i])) items.push(`<li>${inline(lines[i++].replace(/^\d+\. /, ""))}</li>`);
      html.push(`<ol>${items.join("")}</ol>`);
    } else if (line.startsWith("> ")) {
      const buf = [];
      while (i < lines.length && lines[i].startsWith("> ")) buf.push(lines[i++].slice(2));
      html.push(`<div class="tip">💡 ${inline(buf.join(" "))}</div>`);
    } else if (line.startsWith("### ")) {
      html.push(`<h4>${inline(line.slice(4))}</h4>`);
      i++;
    } else if (!line.trim()) {
      i++;
    } else {
      const buf = [];
      while (i < lines.length && lines[i].trim() && !/^(```|\s*[-*] |\d+\. |> |### )/.test(lines[i])) buf.push(lines[i++]);
      html.push(`<p>${inline(buf.join(" "))}</p>`);
    }
  }
  return html.join("");
}

// ---- toasts
export function toast(text, kind = "info", ms = 3200) {
  let box = document.getElementById("toasts");
  if (!box) { box = el("div", { id: "toasts", role: "status", "aria-live": "polite" }); document.body.append(box); }
  const t = el("div", { class: `toast toast-${kind}` }, text);
  box.append(t);
  setTimeout(() => { t.classList.add("out"); setTimeout(() => t.remove(), 400); }, ms);
}

// ---- floating "+50 XP"
export function floatText(anchor, text, cls = "") {
  const r = anchor.getBoundingClientRect();
  const f = el("div", { class: `float-text ${cls}` }, text);
  f.style.left = `${r.left + r.width / 2}px`;
  f.style.top = `${r.top}px`;
  document.body.append(f);
  setTimeout(() => f.remove(), 1600);
}

// ---- confetti
export function confetti(n = 80) {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const layer = el("div", { class: "confetti", "aria-hidden": "true" });
  const colors = ["#ffd23f", "#ee4266", "#3bceac", "#7c5cff", "#0ead69", "#ff9f1c"];
  for (let i = 0; i < n; i++) {
    const p = el("i");
    p.style.left = Math.random() * 100 + "vw";
    p.style.background = colors[i % colors.length];
    p.style.animationDelay = Math.random() * 0.4 + "s";
    p.style.animationDuration = 1.6 + Math.random() * 1.4 + "s";
    p.style.setProperty("--drift", (Math.random() * 200 - 100) + "px");
    p.style.transform = `rotate(${Math.random() * 360}deg)`;
    layer.append(p);
  }
  document.body.append(layer);
  setTimeout(() => layer.remove(), 3400);
}

// ---- modal
export function modal(title, body, buttons = [{ label: "OK" }]) {
  return new Promise((resolve) => {
    const prev = document.activeElement;
    const close = (v) => { back.remove(); document.removeEventListener("keydown", onKey); prev?.focus?.(); resolve(v); };
    const onKey = (e) => { if (e.key === "Escape") close(null); };
    const box = el("div", { class: "modal pixel-box", role: "dialog", "aria-modal": "true", "aria-label": title },
      el("h2", {}, title),
      el("div", { class: "modal-body" }, body),
      el("div", { class: "modal-actions" },
        buttons.map((b) => el("button", { class: `btn ${b.cls || ""}`, onclick: () => close(b.value ?? b.label) }, b.label))));
    const back = el("div", { class: "modal-back", onclick: (e) => { if (e.target === back) close(null); } }, box);
    document.body.append(back);
    document.addEventListener("keydown", onKey);
    box.querySelector(".modal-actions .btn:last-child")?.focus();
  });
}

// ---- UML class diagrams as SVG
// spec: {classes: [{name, attrs:[], methods:[], x, y, abstract}], links: [{from, to, kind}]}
// kind: inherit | compose | aggregate | assoc
export function uml(spec) {
  const W = 170, LH = 16;
  const boxes = {};
  let maxX = 0, maxY = 0;
  for (const c of spec.classes) {
    const h = 24 + LH * (Math.max(1, c.attrs?.length || 0) + Math.max(1, c.methods?.length || 0)) + 12;
    const b = { ...c, w: c.w || W, h };
    boxes[c.name] = b;
    maxX = Math.max(maxX, c.x + b.w);
    maxY = Math.max(maxY, c.y + h);
  }
  const parts = [];
  const defs = `<defs>
    <marker id="m-inherit" viewBox="0 0 12 12" refX="11" refY="6" markerWidth="12" markerHeight="12" orient="auto-start-reverse"><path d="M1,1 L11,6 L1,11 Z" fill="#1d1b2e" stroke="#f4ecd8" stroke-width="1.2"/></marker>
    <marker id="m-compose" viewBox="0 0 16 10" refX="1" refY="5" markerWidth="16" markerHeight="10" orient="auto-start-reverse"><path d="M1,5 L8,1 L15,5 L8,9 Z" fill="#f4ecd8"/></marker>
    <marker id="m-aggregate" viewBox="0 0 16 10" refX="1" refY="5" markerWidth="16" markerHeight="10" orient="auto-start-reverse"><path d="M1,5 L8,1 L15,5 L8,9 Z" fill="#1d1b2e" stroke="#f4ecd8" stroke-width="1.2"/></marker>
    <marker id="m-assoc" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="10" markerHeight="10" orient="auto"><path d="M1,1 L9,5 L1,9" fill="none" stroke="#f4ecd8" stroke-width="1.4"/></marker>
  </defs>`;
  const anchor = (b, other) => {
    const cx = b.x + b.w / 2, cy = b.y + b.h / 2;
    const ox = other.x + other.w / 2, oy = other.y + other.h / 2;
    if (Math.abs(oy - cy) > Math.abs(ox - cx) * (b.h / b.w)) return { x: cx, y: oy > cy ? b.y + b.h : b.y };
    return { x: ox > cx ? b.x + b.w : b.x, y: cy };
  };
  for (const l of spec.links || []) {
    const a = boxes[l.from], b = boxes[l.to];
    if (!a || !b) continue;
    const p1 = anchor(a, b), p2 = anchor(b, a);
    let attrs = "";
    if (l.kind === "inherit") attrs = 'marker-end="url(#m-inherit)"';
    if (l.kind === "assoc") attrs = 'marker-end="url(#m-assoc)"';
    // composition/aggregation: diamond sits on the whole (the "to" box)
    if (l.kind === "compose" || l.kind === "aggregate") attrs = `marker-end="url(#m-${l.kind})"`;
    parts.push(`<line x1="${p1.x}" y1="${p1.y}" x2="${p2.x}" y2="${p2.y}" stroke="#f4ecd8" stroke-width="1.5" ${attrs}/>`);
    if (l.label) parts.push(`<text x="${(p1.x + p2.x) / 2 + 4}" y="${(p1.y + p2.y) / 2 - 4}" class="uml-label">${esc(l.label)}</text>`);
  }
  for (const b of Object.values(boxes)) {
    parts.push(`<rect x="${b.x}" y="${b.y}" width="${b.w}" height="${b.h}" class="uml-box"/>`);
    parts.push(`<text x="${b.x + b.w / 2}" y="${b.y + 17}" class="uml-name${b.abstract ? " uml-abstract" : ""}" text-anchor="middle">${b.abstract ? "«abstract» " : ""}${esc(b.name)}</text>`);
    let y = b.y + 24;
    parts.push(`<line x1="${b.x}" y1="${y}" x2="${b.x + b.w}" y2="${y}" class="uml-sep"/>`);
    for (const a of b.attrs?.length ? b.attrs : [""]) { y += LH; parts.push(`<text x="${b.x + 6}" y="${y - 3}" class="uml-text">${esc(a)}</text>`); }
    y += 5;
    parts.push(`<line x1="${b.x}" y1="${y}" x2="${b.x + b.w}" y2="${y}" class="uml-sep"/>`);
    for (const m of b.methods?.length ? b.methods : [""]) { y += LH; parts.push(`<text x="${b.x + 6}" y="${y - 3}" class="uml-text">${esc(m)}</text>`); }
  }
  return `<svg class="uml" viewBox="-4 -4 ${maxX + 8} ${maxY + 8}" width="${maxX + 8}" role="img" aria-label="UML class diagram">${defs}${parts.join("")}</svg>`;
}

export function fmtDate(iso) {
  return new Date(iso).toLocaleDateString(undefined, { day: "numeric", month: "long", year: "numeric" });
}
