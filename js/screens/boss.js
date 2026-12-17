import * as S from "../state.js";
import { el, md, modal, confetti, floatText, toast } from "../ui.js";
import { play } from "../sound.js";
import { nodeById, isUnlocked, bossStageSolution, FINAL_BOSS_ID, WORLDS, worldCleared } from "../../content/index.js";
import { buildWorkspace } from "./workspace.js";
import { hintPanel, questXp, STYLE_BONUS } from "./quest.js";

const MAX_HEARTS = 3;

export default function bossScreen(root, params, { go, refreshHud }) {
  const b = nodeById(params.id);
  if (!b || b.type !== "boss" || !isUnlocked(b.id, S.isDone)) { go("map"); return; }
  const s = S.getState();
  const total = b.stages.length;
  let stage = Math.min(s.bossStage[b.id] || 0, total); // stages cleared
  let hearts = MAX_HEARTS;
  const wasDone = S.isDone(b.id);
  if (wasDone && stage >= total) stage = 0; // replay from the start, keeping the old code

  const keyFor = (i) => `${b.id}:${i}`;
  const ws = buildWorkspace({
    code: s.code[b.id] ?? b.starter,
    starter: b.starter,
    checkLabel: "Attack",
    onChange: (v) => { s.code[b.id] = v; S.save(); },
    getTests: () => b.stages.slice(0, stage + 1).map((st) => st.tests).join("\n\n"),
    onChecked: (res) => res.passed ? onHit(res) : onMiss(),
  });
  ws.ready.then((ed) => ed.setBlockPaste(b.stages.some((_, i) => s.revealed[keyFor(i)])));

  const hpFill = el("div", { class: "hp-fill" });
  const hpText = el("span", { class: "hp-text" });
  const heartsEl = el("div", { class: "hearts", "aria-label": "Your hearts" });
  const sprite = el("div", { class: "boss-sprite", "aria-hidden": "true" }, b.emoji);
  const stageBox = el("div", { class: "stage-box" });
  const stageList = el("ol", { class: "stage-list" });

  function renderHud() {
    const left = total - stage;
    hpFill.style.width = `${(left / total) * 100}%`;
    hpText.textContent = `${b.name}: ${left} / ${total} HP`;
    heartsEl.textContent = "❤️".repeat(hearts) + "🖤".repeat(MAX_HEARTS - hearts);
    stageList.innerHTML = "";
    b.stages.forEach((st, i) => stageList.append(el("li", { class: i < stage ? "done" : i === stage ? "current" : "locked" },
      i < stage ? "✓ " : i === stage ? "⚔ " : "🔒 ", st.title)));
  }

  function renderStage() {
    stageBox.innerHTML = "";
    if (stage >= total) {
      stageBox.append(el("div", { class: "task" }, el("h2", {}, "🏆 Defeated!"), el("div", { html: md(b.outro || "The boss is beaten.") })));
      return;
    }
    const st = b.stages[stage];
    stageBox.append(
      el("div", { class: "task" },
        el("h2", {}, `⚔ Stage ${stage + 1} of ${total}: ${st.title}`),
        el("div", { html: md(st.task) }),
        stage > 0 ? el("p", { class: "muted" }, "Keep your code from the earlier stages: every attack re-checks them too.") : null),
      hintPanel({
        key: keyFor(stage), hints: st.hints, solution: bossStageSolution(b, stage),
        onReveal: () => { ws.editor?.setBlockPaste(true); toast("Pasting is now switched off for this boss.", "warn"); },
      }));
  }

  function onMiss() {
    play("fail");
    s.fails[b.id] = (s.fails[b.id] || 0) + 1;
    S.save();
    hearts -= 1;
    root.querySelector(".boss-arena").classList.remove("player-hit");
    void root.offsetWidth;
    root.querySelector(".boss-arena").classList.add("player-hit");
    sprite.classList.remove("taunt"); void sprite.offsetWidth; sprite.classList.add("taunt");
    if (hearts <= 0) {
      toast(`${b.name} knocks you back! Catch your breath: your hearts are restored. Read the failed tests for clues.`, "bad", 5000);
      hearts = MAX_HEARTS;
    }
    renderHud();
  }

  async function onHit(res) {
    play("hit");
    sprite.classList.remove("hurt"); void sprite.offsetWidth; sprite.classList.add("hurt");
    floatText(sprite, "−1 HP", "dmg-float");
    stage += 1;
    if (!wasDone) s.bossStage[b.id] = stage;
    S.save();
    renderHud();
    renderStage();
    if (stage < total) {
      toast(`Direct hit! Stage ${stage} cleared.`, "good");
      return;
    }
    // ---- victory
    const first = !S.isDone(b.id);
    let gained = 0, levelled = false;
    if (first) {
      const hints = b.stages.reduce((n, _, i) => n + (s.hintsSeen[keyFor(i)] || 0), 0);
      const revealed = b.stages.some((_, i) => s.revealed[keyFor(i)]);
      gained = questXp(b.xp || 300, hints, revealed) + (res.style?.bonus ? STYLE_BONUS : 0);
      s.completed[b.id] = { xp: gained, hints, revealed, style: !!res.style?.bonus, boss: true, fails: s.fails[b.id] || 0, at: new Date().toISOString() };
      levelled = S.addXp(gained);
      S.award("boss_slayer");
      if (revealed) S.award("scribe");
      if (WORLDS.filter((w) => worldCleared(w, S.isDone)).length >= 4) S.award("halfway");
      if (b.id === FINAL_BOSS_ID) S.award("champion");
      S.save();
      refreshHud();
    }
    sprite.classList.add("defeated");
    play("victory");
    confetti(140);
    const isFinal = b.id === FINAL_BOSS_ID;
    const choice = await modal(isFinal ? "Pythonia is saved!" : `${b.name} is defeated!`,
      el("div", { class: "win-body" },
        el("div", { class: "win-stars", "aria-hidden": "true" }, "👑"),
        el("p", {}, first ? `You earned ${gained} XP.` : "Boss replayed. You already earned its XP."),
        levelled ? el("p", { class: "lvl-up" }, `⬆ Level up! You are now level ${S.levelInfo().level}: ${S.levelInfo().rank}.`) : null,
        el("div", { html: md(b.outro || "") })),
      isFinal ? [{ label: "Claim your certificate 📜", value: "cert", cls: "btn-gold" }]
        : [{ label: "Back to the map ▶", value: "map", cls: "btn-gold" }]);
    if (choice === "cert") go("certificate");
    else if (choice) go("map");
  }

  renderHud();
  renderStage();

  const left = el("section", { class: "brief pixel-box boss-brief", "aria-label": "Boss briefing" },
    el("div", { class: "brief-head" },
      el("button", { class: "btn btn-small btn-ghost", onclick: () => go("map"), "aria-label": "Back to map" }, "← Map"),
      el("div", { class: "brief-crumb" }, `World ${b.worldIndex + 1} · Boss battle`),
      wasDone ? el("span", { class: "chip chip-done" }, "✓ Defeated") : el("span", { class: "chip" }, `${b.xp || 300} XP`)),
    el("div", { class: "boss-arena" },
      sprite,
      el("div", { class: "boss-bars" },
        el("div", { class: "hp-bar", role: "progressbar", "aria-label": "Boss health" }, hpFill, hpText),
        heartsEl)),
    el("details", { class: "lesson", open: stage === 0 },
      el("summary", {}, `📜 ${b.title || b.name}`),
      el("div", { html: md(b.story) })),
    stageList,
    stageBox);

  root.append(el("div", { class: "quest-wrap boss-wrap" }, left, ws.node));
  return () => ws.dispose();
}
