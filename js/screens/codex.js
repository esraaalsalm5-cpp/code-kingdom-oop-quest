import * as S from "../state.js";
import { el, md } from "../ui.js";
import { WORLDS } from "../../content/index.js";

// The Codex collects every concept you've unlocked by completing quests.
export default function codexScreen(root) {
  const search = el("input", { class: "text-input", type: "search", placeholder: "Search the codex…", "aria-label": "Search the codex" });
  const list = el("div", { class: "codex-list" });
  let total = 0, unlocked = 0;
  WORLDS.forEach((w) => w.quests.forEach((q) => (q.codex || []).forEach(() => { total++; if (S.isDone(q.id)) unlocked++; })));

  function render() {
    const term = search.value.trim().toLowerCase();
    list.innerHTML = "";
    WORLDS.forEach((w, wi) => {
      const entries = [];
      w.quests.forEach((q) => (q.codex || []).forEach((c) => {
        const open = S.isDone(q.id);
        if (term && (!open || !(c.term + " " + c.def).toLowerCase().includes(term))) return;
        entries.push(open
          ? el("article", { class: "codex-entry" }, el("h3", {}, c.term), el("div", { html: md(c.def) }))
          : el("article", { class: "codex-entry locked" }, el("h3", {}, "🔒 ???"), el("p", { class: "muted" }, `Complete “${q.title}” to unlock.`)));
      }));
      if (entries.length) list.append(el("section", { class: "codex-world" }, el("h2", { style: `color:${w.color}` }, `${w.emoji} World ${wi + 1}: ${w.name}`), el("div", { class: "codex-grid" }, entries)));
    });
    if (!list.childNodes.length) list.append(el("p", { class: "muted" }, "Nothing found."));
  }
  search.addEventListener("input", render);
  render();
  root.append(el("div", { class: "page-wrap" },
    el("div", { class: "page-head" }, el("h1", {}, "📖 The Codex"), el("span", { class: "chip" }, `${unlocked} / ${total} entries`), el("span", { class: "spacer" }), search),
    list));
}
