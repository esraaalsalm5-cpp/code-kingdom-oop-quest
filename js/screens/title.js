import * as S from "../state.js";
import { el, modal, toast } from "../ui.js";
import { play } from "../sound.js";

export default function titleScreen(root, _p, { go }) {
  const has = S.hasSave() && S.getState();
  const fileInput = el("input", { type: "file", accept: "application/json,.json", hidden: true, "aria-hidden": "true" });
  fileInput.addEventListener("change", async () => {
    const f = fileInput.files[0];
    if (!f) return;
    try {
      S.importJson(await f.text());
      play("success");
      toast("Save loaded. Welcome back!", "good");
      go("map");
    } catch (err) {
      play("fail");
      toast(err.message, "bad");
    }
    fileInput.value = "";
  });

  async function newGame() {
    play("click");
    if (has) {
      const ok = await modal("Start a new game?", el("p", {}, "This replaces your current save. Export it first from your Profile if you want to keep it."),
        [{ label: "Cancel", value: false }, { label: "Start over", value: true, cls: "btn-danger" }]);
      if (!ok) return;
    }
    const input = el("input", { class: "text-input", maxlength: 24, placeholder: "Your name", "aria-label": "Your name", value: "" });
    const body = el("div", {}, el("p", {}, "What should the kingdom call you? (This goes on your certificate.)"), input);
    setTimeout(() => input.focus(), 50);
    input.addEventListener("keydown", (e) => { if (e.key === "Enter") body.closest(".modal").querySelector(".modal-actions .btn:last-child").click(); });
    const res = await modal("A new adventurer!", body, [{ label: "Back", value: false }, { label: "Begin quest ▶", value: true, cls: "btn-gold" }]);
    if (!res) return;
    S.newGame(input.value);
    play("levelup");
    go("map", { intro: true });
  }

  root.append(
    el("div", { class: "title-wrap" },
      el("div", { class: "stars", "aria-hidden": "true" }),
      el("div", { class: "castle", "aria-hidden": "true" }, "🏰"),
      el("h1", { class: "title-logo" }, "CODE KINGDOM", el("span", {}, "THE OOP QUEST")),
      el("p", { class: "title-tag" }, "Learn object-oriented Python by saving the Kingdom of Pythonia: one class at a time."),
      el("div", { class: "title-menu" },
        el("button", { class: "btn btn-gold btn-big", disabled: !has, onclick: () => { play("click"); go("map"); } },
          has ? `▶ Continue as ${S.getState().name}` : "▶ Continue"),
        el("button", { class: "btn btn-big", onclick: newGame }, "✦ New game"),
        el("button", { class: "btn btn-big", onclick: () => fileInput.click() }, "⤒ Import save")),
      el("p", { class: "title-foot" }, "Runs entirely in your browser. Your progress is saved on this device."),
      fileInput));
}
