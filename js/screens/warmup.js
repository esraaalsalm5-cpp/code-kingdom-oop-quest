import * as S from "../state.js";
import { el, md, highlight, confetti } from "../ui.js";
import { play } from "../sound.js";
import { NODES } from "../../content/index.js";

// Daily warm-up: 3 quick questions drawn from quests you've already finished.
function pool() {
  return NODES.filter((n) => n.type === "quest" && n.quiz && S.isDone(n.id));
}
export function warmupAvailable() {
  return pool().length >= 2 && !S.warmupDoneToday();
}

function shuffle(a) {
  const b = a.slice();
  for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; }
  return b;
}

export default function warmupScreen(root, _p, { go, refreshHud }) {
  const p = pool();
  const wrap = el("div", { class: "page-wrap warmup" });
  root.append(wrap);
  if (p.length < 2) {
    wrap.append(el("section", { class: "pixel-box center" },
      el("h1", {}, "☀️ Daily warm-up"),
      el("p", {}, "Finish at least two quests to unlock warm-ups. They mix in questions on what you've already learned, so it stays fresh."),
      el("button", { class: "btn btn-gold", onclick: () => go("map") }, "Back to the map")));
    return;
  }
  const already = S.warmupDoneToday();
  const qs = shuffle(p).slice(0, 3).map((n) => n.quiz);
  let i = 0, correct = 0;

  function show() {
    wrap.innerHTML = "";
    if (i >= qs.length) {
      let levelled = false;
      if (!already) levelled = S.finishWarmup(correct);
      refreshHud();
      play(levelled ? "levelup" : "success");
      if (correct === qs.length) confetti();
      wrap.append(el("section", { class: "pixel-box center pop-in" },
        el("h1", {}, correct === qs.length ? "☀️ Perfect warm-up!" : "☀️ Warm-up done"),
        el("p", {}, `You got ${correct} of ${qs.length} right.${already ? " (Practice round: today's XP was already claimed.)" : ` +${correct * 10} XP.`}`),
        el("div", { class: "btn-row center" },
          el("button", { class: "btn", onclick: () => go("warmup") }, "Practice again"),
          el("button", { class: "btn btn-gold", onclick: () => go("map") }, "To the map ▶"))));
      return;
    }
    const q = qs[i];
    const feedback = el("div", { class: "quiz-feedback", "aria-live": "polite" });
    const next = el("button", { class: "btn btn-gold", hidden: true, onclick: () => { i++; show(); } }, i + 1 < qs.length ? "Next ▶" : "Finish ▶");
    const opts = shuffle(q.options.map((o, idx) => ({ o, idx })));
    const buttons = opts.map(({ o, idx }) => el("button", {
      class: "quiz-opt",
      onclick: (e) => {
        buttons.forEach((b) => { b.disabled = true; });
        const right = idx === q.answer;
        if (right) { correct++; play("success"); } else play("fail");
        e.currentTarget.classList.add(right ? "right" : "wrong");
        buttons.find((b) => b.dataset.idx === String(q.answer))?.classList.add("right");
        feedback.append(el("div", { class: right ? "good" : "bad" }, right ? "✓ Correct!" : "✗ Not quite."), el("div", { html: md(q.why || "") }));
        next.hidden = false;
        next.focus();
      },
      "data-idx": idx,
    }, el("span", { html: md(o).replace(/^<p>|<\/p>$/g, "") })));
    wrap.append(el("section", { class: "pixel-box quiz pop-in" },
      el("div", { class: "quiz-top" }, el("h1", {}, "☀️ Daily warm-up"), el("span", { class: "chip" }, `Question ${i + 1} of ${qs.length}`)),
      el("div", { class: "quiz-q", html: md(q.q) }),
      q.code ? el("pre", { class: "code", html: highlight(q.code) }) : null,
      el("div", { class: "quiz-opts" }, buttons),
      feedback, el("div", { class: "btn-row" }, next)));
  }
  show();
}
