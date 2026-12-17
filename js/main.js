// Boots the game and switches between screens.
import * as S from "./state.js";
import { el, toast } from "./ui.js";
import { play, toggleMute, isMuted } from "./sound.js";
import { warmUp, onStatus } from "./python.js";
import { preloadEditor } from "./editor.js";

import titleScreen from "./screens/title.js";
import mapScreen from "./screens/map.js";
import questScreen from "./screens/quest.js";
import bossScreen from "./screens/boss.js";
import profileScreen from "./screens/profile.js";
import codexScreen from "./screens/codex.js";
import warmupScreen from "./screens/warmup.js";
import certificateScreen from "./screens/certificate.js";

const SCREENS = {
  title: titleScreen, map: mapScreen, quest: questScreen, boss: bossScreen,
  profile: profileScreen, codex: codexScreen, warmup: warmupScreen, certificate: certificateScreen,
};

const app = document.getElementById("app");
let current = null; // {name, cleanup}

export function go(name, params = {}) {
  if (name !== "title" && !S.getState()) name = "title";
  const screen = SCREENS[name];
  current?.cleanup?.();
  app.innerHTML = "";
  app.className = `screen-${name}`;
  if (name !== "title") app.append(hud(name));
  const body = el("main", { class: "screen fade-in", id: "screen" });
  app.append(body);
  const cleanup = screen(body, params, { go, refreshHud });
  current = { name, cleanup };
  const hash = name === "quest" || name === "boss" ? `#${name}/${params.id}` : `#${name}`;
  if (location.hash !== hash) history.replaceState(null, "", hash);
  window.scrollTo(0, 0);
}

// ---- top bar shown on every screen but the title
function hud(active) {
  const s = S.getState();
  const lv = S.levelInfo();
  const pct = Math.min(100, Math.round((lv.into / lv.need) * 100));
  const navBtn = (name, icon, label) => el("button", {
    class: `icon-btn ${active === name ? "active" : ""}`, title: label, "aria-label": label,
    onclick: () => { play("click"); go(name); },
  }, icon, el("span", { class: "nav-label" }, label));
  const mute = el("button", {
    class: "icon-btn", id: "mute-btn", title: isMuted() ? "Sound off" : "Sound on", "aria-label": isMuted() ? "Turn sound on" : "Turn sound off",
    onclick: () => {
      const m = toggleMute();
      mute.firstChild.textContent = m ? "🔇" : "🔊";
      mute.title = m ? "Sound off" : "Sound on";
      mute.setAttribute("aria-label", m ? "Turn sound on" : "Turn sound off");
      if (!m) play("click");
    },
  }, el("span", {}, isMuted() ? "🔇" : "🔊"));
  return el("header", { class: "hud" },
    el("button", { class: "logo-mini", onclick: () => go("map"), "aria-label": "Back to the map", title: "Map" }, "CODE KINGDOM"),
    el("div", { class: "hud-player" },
      el("div", { class: "hud-name" }, s.name, el("span", { class: "hud-rank" }, ` · Lv ${lv.level} ${lv.rank}`)),
      el("div", { class: "xpbar", role: "progressbar", "aria-label": "XP to next level", "aria-valuenow": pct, "aria-valuemin": 0, "aria-valuemax": 100 },
        el("div", { class: "xpfill", style: `width:${pct}%` }),
        el("span", { class: "xptext" }, `${s.xp} XP · ${lv.need - lv.into} to next level`))),
    el("div", { class: "hud-streak", title: "Days in a row you've played" }, `🔥 ${s.streak.count}`),
    el("nav", { class: "hud-nav", "aria-label": "Main" },
      navBtn("map", "🗺️", "Map"),
      navBtn("warmup", "☀️", "Warm-up"),
      navBtn("codex", "📖", "Codex"),
      navBtn("profile", "🧙", "Profile"),
      mute));
}

export function refreshHud() {
  const old = app.querySelector(".hud");
  if (old && current) old.replaceWith(hud(current.name));
}

// ---- python status pill
const pill = el("div", { class: "py-status", role: "status" });
document.body.append(pill);
onStatus((st) => {
  pill.dataset.state = st;
  pill.textContent = { idle: "", loading: "⏳ Loading Python…", ready: "🐍 Python ready", error: "⚠️ Python failed to load: check your connection" }[st];
  if (st === "ready") setTimeout(() => { if (pill.dataset.state === "ready") pill.dataset.state = "hidden"; }, 2500);
});

S.onBadge((b) => {
  play("badge");
  toast(`${b.icon} Badge earned: ${b.name}!`, "badge", 4500);
});

// ---- boot
S.load();
if (S.getState()) S.touchStreak();
warmUp().catch(() => {});
preloadEditor();

function fromHash() {
  const [hName, hId] = location.hash.slice(1).split("/");
  if (S.getState() && SCREENS[hName] && hName !== "title") go(hName, { id: hId });
  else go("title");
}
fromHash();
// go() updates the hash with replaceState, which doesn't fire this; only typed or linked hashes do.
window.addEventListener("hashchange", fromHash);

window.addEventListener("unhandledrejection", (e) => {
  console.error(e.reason);
});
