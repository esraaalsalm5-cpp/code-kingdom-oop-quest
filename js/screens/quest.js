import * as S from "../state.js";
import { el, md, uml, highlight, modal, confetti, floatText, toast } from "../ui.js";
import { play } from "../sound.js";
import { runCode } from "../python.js";
import { nodeById, isUnlocked, NODES } from "../../content/index.js";
import { buildWorkspace } from "./workspace.js";

export const HINT_COST = 0.15;     // each hint takes 15% off the quest's XP
export const REVEAL_FACTOR = 0.3;  // revealing the answer leaves 30%
export const STYLE_BONUS = 25;

export function questXp(base, hints, revealed) {
  if (revealed) return Math.round(base * REVEAL_FACTOR);
  return Math.round(base * Math.max(0.4, 1 - hints * HINT_COST));
}

// Hints + Reveal, shared by quests and boss stages.
export function hintPanel({ key, hints, solution, onReveal }) {
  const s = S.getState();
  const box = el("div", { class: "hint-panel" });
  function render() {
    box.innerHTML = "";
    const seen = s.hintsSeen[key] || 0;
    for (let i = 0; i < seen && i < hints.length; i++) {
      box.append(el("div", { class: "hint pop-in" }, el("strong", {}, `Hint ${i + 1}: `), el("span", { html: md(hints[i]).replace(/^<p>|<\/p>$/g, "") })));
    }
    const row = el("div", { class: "hint-actions" });
    if (seen < hints.length) {
      row.append(el("button", {
        class: "btn btn-small", onclick: () => {
          s.hintsSeen[key] = seen + 1;
          S.save();
          play("hint");
          render();
        },
      }, `💡 Hint ${seen + 1} of ${hints.length} (−${Math.round(HINT_COST * 100)}% XP)`));
    }
    if (!s.revealed[key]) {
      row.append(el("button", {
        class: "btn btn-small btn-ghost", onclick: async () => {
          const ok = await modal("Reveal the solution?",
            el("div", { html: md(`You'll see a model answer, but you must **type it in yourself**: pasting is switched off. This quest will then give only ${Math.round(REVEAL_FACTOR * 100)}% XP.\n\nTry the hints first if you haven't!`) }),
            [{ label: "Keep trying", value: false }, { label: "Reveal", value: true, cls: "btn-danger" }]);
          if (!ok) return;
          s.revealed[key] = true;
          S.save();
          render();
          onReveal?.();
        },
      }, "👁 Reveal solution"));
    }
    if (row.childNodes.length) box.append(row);
    if (s.revealed[key]) {
      box.append(el("div", { class: "reveal pop-in" },
        el("div", { class: "reveal-head" }, "Model solution: read it, understand it, then type it into the editor (no pasting)."),
        el("pre", { class: "code no-copy", html: highlight(solution), oncopy: (e) => { e.preventDefault(); toast("Type it yourself: that's how it sticks!", "warn"); } })));
    }
  }
  render();
  return box;
}

export default function questScreen(root, params, { go, refreshHud }) {
  const q = nodeById(params.id);
  if (!q || q.type !== "quest" || !isUnlocked(q.id, S.isDone)) { go("map"); return; }
  const s = S.getState();
  const wasDone = S.isDone(q.id);
  const worldNum = q.worldIndex + 1;

  const ws = buildWorkspace({
    code: s.code[q.id] ?? q.starter,
    starter: q.starter,
    onChange: (v) => { s.code[q.id] = v; S.save(); },
    getTests: () => q.tests,
    onChecked: (res) => res.passed ? onPass(res) : onFail(),
  });

  // Block pasting once the answer has been revealed.
  ws.ready.then((ed) => ed.setBlockPaste(!!s.revealed[q.id]));

  function onFail() {
    play("fail");
    s.fails[q.id] = (s.fails[q.id] || 0) + 1;
    S.save();
    root.querySelector(".workspace")?.classList.remove("shake");
    void root.offsetWidth;
    root.querySelector(".workspace")?.classList.add("shake");
    if (s.fails[q.id] === 3 && (s.hintsSeen[q.id] || 0) === 0) toast("Tip: try a hint, it costs only a little XP.", "info");
  }

  async function onPass(res) {
    const first = !S.isDone(q.id);
    let gained = 0;
    let levelled = false;
    if (first) {
      const hints = s.hintsSeen[q.id] || 0;
      const revealed = !!s.revealed[q.id];
      gained = questXp(q.xp || 100, hints, revealed);
      if (res.style?.bonus) gained += STYLE_BONUS;
      s.completed[q.id] = { xp: gained, hints, revealed, style: !!res.style?.bonus, fails: s.fails[q.id] || 0, at: new Date().toISOString() };
      levelled = S.addXp(gained);
      const comp = Object.values(s.completed);
      S.award("first_steps");
      if (comp.filter((c) => !c.boss && !c.hints && !c.revealed).length >= 5) S.award("no_hints");
      if (comp.filter((c) => c.style).length >= 5) S.award("stylist");
      if ((s.fails[q.id] || 0) >= 5) S.award("persistent");
      if (revealed) S.award("scribe");
      S.save();
      refreshHud();
    }
    play(levelled ? "levelup" : "success");
    confetti();
    floatText(root.querySelector(".btn-check") || root, first ? `+${gained} XP` : "✓", "xp-float");
    const idx = NODES.findIndex((n) => n.id === q.id);
    const nxt = NODES[idx + 1];
    const body = el("div", { class: "win-body" },
      el("div", { class: "win-stars", "aria-hidden": "true" }, "★ ★ ★"),
      el("p", {}, first ? `You earned ${gained} XP${res.style?.bonus ? ` (including a +${STYLE_BONUS} style bonus)` : ""}.` : "Quest replayed. You already earned its XP."),
      levelled ? el("p", { class: "lvl-up" }, `⬆ Level up! You are now level ${S.levelInfo().level}: ${S.levelInfo().rank}.`) : null,
      q.outro ? el("div", { class: "win-outro", html: md(q.outro) }) : null);
    const choice = await modal("Quest complete!", body, [
      { label: "Stay here", value: "stay" },
      { label: "Map", value: "map" },
      ...(nxt ? [{ label: nxt.type === "boss" ? "Face the boss ⚔" : "Next quest ▶", value: "next", cls: "btn-gold" }] : []),
    ]);
    if (choice === "map") go("map");
    else if (choice === "next" && nxt) go(nxt.type, { id: nxt.id });
  }

  const exampleOut = async () => {
    play("run");
    ws.setBusy(true, "Running the example…");
    try {
      const r = await runCode(q.example);
      ws.setBusy(false);
      ws.showOutput("# Example output\n" + r.stdout, r.error);
    } catch (err) {
      ws.setBusy(false);
      ws.showOutput("", { message: err.message });
    }
  };

  const left = el("section", { class: "brief pixel-box", "aria-label": "Quest briefing" },
    el("div", { class: "brief-head" },
      el("button", { class: "btn btn-small btn-ghost", onclick: () => go("map"), "aria-label": "Back to map" }, "← Map"),
      el("div", { class: "brief-crumb" }, `World ${worldNum} · Quest ${q.index + 1} of ${q.world.quests.length}`),
      wasDone ? el("span", { class: "chip chip-done" }, "✓ Completed") : el("span", { class: "chip" }, `${q.xp || 100} XP`)),
    el("h1", { class: "quest-title" }, q.title),
    el("div", { class: "story" }, el("span", { class: "story-who", "aria-hidden": "true" }, q.npc?.emoji || q.world.npc.emoji),
      el("div", {}, el("div", { class: "story-name" }, q.npc?.name || q.world.npc.name), el("div", { html: md(q.story) }))),
    el("details", { class: "lesson", open: true },
      el("summary", {}, "📜 Lesson"),
      el("div", { class: "lesson-body", html: md(q.lesson) }),
      q.uml ? el("div", { class: "uml-wrap", html: uml(q.uml) }) : null),
    q.example ? el("details", { class: "example", open: true },
      el("summary", {}, "🔍 Example"),
      el("pre", { class: "code", html: highlight(q.example) }),
      el("button", { class: "btn btn-small", onclick: exampleOut }, "▶ Run example")) : null,
    el("div", { class: "task" }, el("h2", {}, "🎯 Your task"), el("div", { html: md(q.task) })),
    hintPanel({
      key: q.id, hints: q.hints, solution: q.solution, onReveal: () => {
        ws.editor?.setBlockPaste(true);
        toast("Pasting is now switched off for this quest.", "warn");
      },
    }));

  root.append(el("div", { class: "quest-wrap" }, left, ws.node));
  return () => ws.dispose();
}
