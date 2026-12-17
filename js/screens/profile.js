import * as S from "../state.js";
import { el, modal, toast, fmtDate } from "../ui.js";
import { play } from "../sound.js";
import { WORLDS, NODES, worldCleared } from "../../content/index.js";

export default function profileScreen(root, _p, { go, refreshHud }) {
  const s = S.getState();
  const lv = S.levelInfo();
  const doneQuests = NODES.filter((n) => n.type === "quest" && S.isDone(n.id)).length;
  const doneBosses = NODES.filter((n) => n.type === "boss" && S.isDone(n.id)).length;
  const totalQuests = NODES.filter((n) => n.type === "quest").length;
  const hintsUsed = Object.values(s.hintsSeen).reduce((a, b) => a + b, 0);
  const styleBonuses = Object.values(s.completed).filter((c) => c.style).length;

  const nameInput = el("input", { class: "text-input", value: s.name, maxlength: 24, "aria-label": "Your name" });
  nameInput.addEventListener("change", () => {
    s.name = nameInput.value.trim() || s.name;
    nameInput.value = s.name;
    S.save();
    refreshHud();
    toast("Name saved.", "good");
  });

  const fileInput = el("input", { type: "file", accept: "application/json,.json", hidden: true });
  fileInput.addEventListener("change", async () => {
    const f = fileInput.files[0];
    if (!f) return;
    try {
      S.importJson(await f.text());
      play("success");
      toast("Save imported.", "good");
      go("profile");
    } catch (err) {
      play("fail");
      toast(err.message, "bad");
    }
    fileInput.value = "";
  });

  function exportSave() {
    const blob = new Blob([S.exportJson()], { type: "application/json" });
    const a = el("a", { href: URL.createObjectURL(blob), download: `code-kingdom-save-${new Date().toISOString().slice(0, 10)}.json` });
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    play("click");
    toast("Save exported. Keep the file somewhere safe!", "good");
  }

  async function reset() {
    const ok = await modal("Delete all progress?", el("p", {}, "This wipes your XP, quests, badges and code from this browser. Export a backup first if you might want it back."),
      [{ label: "Cancel", value: false }, { label: "Delete everything", value: true, cls: "btn-danger" }]);
    if (!ok) return;
    S.wipe();
    go("title");
  }

  const stat = (label, value) => el("div", { class: "stat" }, el("div", { class: "stat-v" }, value), el("div", { class: "stat-l" }, label));

  root.append(el("div", { class: "page-wrap" },
    el("section", { class: "pixel-box profile-card" },
      el("div", { class: "avatar", "aria-hidden": "true" }, ["🧑‍🌾", "🧑‍🎓", "🛡️", "📜", "⚔️", "🛡️", "🧬", "🎭", "🏛️", "🧙", "👑"][Math.min(lv.level - 1, 10)]),
      el("div", { class: "profile-main" },
        el("label", { class: "field-label" }, "Name", nameInput),
        el("div", { class: "profile-rank" }, `Level ${lv.level} · ${lv.rank}`),
        el("div", { class: "muted" }, `Adventuring since ${fmtDate(s.createdAt)}`))),
    el("section", { class: "stats-grid" },
      stat("Total XP", s.xp),
      stat("Quests", `${doneQuests} / ${totalQuests}`),
      stat("Bosses", `${doneBosses} / ${WORLDS.length}`),
      stat("Worlds cleared", WORLDS.filter((w) => worldCleared(w, S.isDone)).length),
      stat("Day streak", `🔥 ${s.streak.count}`),
      stat("Warm-ups", s.warmups.done),
      stat("Code runs", s.stats.runs),
      stat("Checks", s.stats.checks),
      stat("Hints used", hintsUsed),
      stat("Style bonuses", styleBonuses)),
    el("section", { class: "pixel-box" },
      el("h2", {}, `Badges (${s.badges.length} / ${Object.keys(S.BADGES).length})`),
      el("div", { class: "badge-grid" }, Object.entries(S.BADGES).map(([id, b]) => {
        const got = s.badges.includes(id);
        return el("div", { class: `badge ${got ? "got" : ""}`, title: b.desc },
          el("div", { class: "badge-icon", "aria-hidden": "true" }, got ? b.icon : "❔"),
          el("div", { class: "badge-name" }, b.name),
          el("div", { class: "badge-desc" }, b.desc));
      }))),
    el("section", { class: "pixel-box" },
      el("h2", {}, "Save data"),
      el("p", { class: "muted" }, "Your progress lives in this browser. Export it to move to another computer or keep a backup."),
      el("div", { class: "btn-row" },
        el("button", { class: "btn", onclick: exportSave }, "⤓ Export save (JSON)"),
        el("button", { class: "btn", onclick: () => fileInput.click() }, "⤒ Import save"),
        S.isDone(NODES[NODES.length - 1].id) ? el("button", { class: "btn btn-gold", onclick: () => go("certificate") }, "📜 Certificate") : null,
        el("span", { class: "spacer" }),
        el("button", { class: "btn btn-danger", onclick: reset }, "Delete progress")),
      fileInput)));
}
