import * as S from "../state.js";
import { el, modal, md } from "../ui.js";
import { play } from "../sound.js";
import { WORLDS, NODES, isUnlocked, worldUnlocked, worldCleared, nextNode, FINAL_BOSS_ID } from "../../content/index.js";
import { warmupAvailable } from "./warmup.js";

let selectedWorld = null;

export default function mapScreen(root, params, { go }) {
  const done = (id) => S.isDone(id);
  const next = nextNode(done);
  if (selectedWorld == null || !worldUnlocked(WORLDS[selectedWorld], done)) {
    selectedWorld = next ? next.worldIndex : WORLDS.length - 1;
  }

  const worldList = el("div", { class: "world-list", role: "list" });
  const panel = el("section", { class: "world-panel pixel-box" });

  function renderList() {
    worldList.innerHTML = "";
    WORLDS.forEach((w, i) => {
      const open = worldUnlocked(w, done);
      const cleared = worldCleared(w, done);
      const count = w.quests.filter((q) => done(q.id)).length + (cleared ? 1 : 0);
      const total = w.quests.length + 1;
      worldList.append(el("button", {
        class: `world-card ${i === selectedWorld ? "selected" : ""} ${open ? "" : "locked"} ${cleared ? "cleared" : ""}`,
        role: "listitem",
        style: `--wc:${w.color}`,
        "aria-label": `World ${i + 1}: ${w.name}. ${open ? `${count} of ${total} done` : "Locked"}`,
        onclick: () => {
          if (!open) { play("fail"); return; }
          play("click");
          selectedWorld = i;
          renderList();
          renderPanel();
        },
      },
      el("span", { class: "wc-emoji" }, open ? w.emoji : "🔒"),
      el("span", { class: "wc-text" },
        el("span", { class: "wc-num" }, `WORLD ${i + 1}`),
        el("span", { class: "wc-name" }, w.name),
        el("span", { class: "wc-bar" }, el("span", { style: `width:${(count / total) * 100}%` }))),
      cleared ? el("span", { class: "wc-star", "aria-hidden": "true" }, "★") : null));
    });
  }

  function renderPanel() {
    const w = WORLDS[selectedWorld];
    panel.innerHTML = "";
    panel.style.setProperty("--wc", w.color);
    const nodes = NODES.filter((n) => n.world === w);
    const path = el("div", { class: "node-path" });
    nodes.forEach((n, i) => {
      const unlocked = isUnlocked(n.id, done);
      const isDone = done(n.id);
      const isNext = next && next.id === n.id;
      const label = n.type === "boss" ? `Boss: ${n.name}` : `Quest ${i + 1}: ${n.title}`;
      path.append(el("button", {
        class: `node ${n.type} ${isDone ? "done" : ""} ${unlocked ? "" : "locked"} ${isNext ? "next" : ""}`,
        style: `--i:${i}`,
        "aria-label": `${label}${isDone ? " (complete)" : unlocked ? "" : " (locked)"}`,
        title: label,
        onclick: () => {
          if (!unlocked) { play("fail"); return; }
          play("click");
          go(n.type, { id: n.id });
        },
      },
      el("span", { class: "node-icon" }, n.type === "boss" ? (unlocked ? n.emoji : "🔒") : isDone ? "★" : unlocked ? String(i + 1) : "🔒"),
      el("span", { class: "node-label" }, n.type === "boss" ? n.name : n.title)));
    });

    const doneCount = nodes.filter((n) => done(n.id)).length;
    panel.append(
      el("div", { class: "world-banner" },
        el("div", { class: "wb-emoji", "aria-hidden": "true" }, w.emoji),
        el("div", {},
          el("div", { class: "wb-num" }, `WORLD ${selectedWorld + 1} · ${w.topic}`),
          el("h2", {}, w.name),
          el("div", { class: "wb-story", html: md(w.intro) }))),
      path,
      el("div", { class: "world-foot" },
        el("span", {}, `${doneCount} / ${nodes.length} complete`),
        next && next.world === w
          ? el("button", { class: "btn btn-gold", onclick: () => { play("click"); go(next.type, { id: next.id }); } },
            `▶ ${next.type === "boss" ? "Face the boss" : "Next quest"}`)
          : null));
  }

  const s = S.getState();
  const finished = done(FINAL_BOSS_ID);
  const banners = el("div", { class: "map-banners" });
  if (warmupAvailable()) {
    banners.append(el("div", { class: "banner banner-warm" },
      el("span", {}, "☀️ Your daily warm-up is ready: 3 quick questions on what you've learned (+10 XP each)."),
      el("button", { class: "btn btn-small", onclick: () => go("warmup") }, "Warm up")));
  }
  if (finished) {
    banners.append(el("div", { class: "banner banner-gold" },
      el("span", {}, "👑 You have saved Pythonia! Your Certificate of Mastery awaits."),
      el("button", { class: "btn btn-small btn-gold", onclick: () => go("certificate") }, "View certificate")));
  }

  renderList();
  renderPanel();
  root.append(el("div", { class: "map-wrap" },
    el("aside", { class: "map-side" }, el("h2", { class: "side-title" }, "The Kingdom of Pythonia"), worldList),
    el("div", { class: "map-main" }, banners, panel)));

  if (params.intro) {
    modal(`Welcome, ${s.name}!`, el("div", { html: md(`The Kingdom of **Pythonia** has fallen into chaos. Its people, buildings and creatures were once *objects*, built from careful *classes*. Now the blueprints are broken.

Travel through **7 worlds**, solve quests by writing real Python, and defeat each world's boss to restore the kingdom.

- Read the lesson, then write code in the editor.
- **Run** (Ctrl+Enter) to try your code. **Check** (Ctrl+Shift+Enter) to test it.
- Stuck? Hints cost a little XP. Revealing the answer costs more, and you'll retype it by hand.

Come back every day to keep your 🔥 streak alive.`) }), [{ label: "Let's go! ▶", cls: "btn-gold" }]);
  }
}
