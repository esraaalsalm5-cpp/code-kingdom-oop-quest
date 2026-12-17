// Game state: progress, XP, streaks and badges, saved in localStorage.
import { SAVE_KEY, SAVE_VERSION } from "./config.js";

export const RANKS = [
  "Code Peasant", "Apprentice", "Squire", "Scribe", "Knight of Classes",
  "Guardian", "Inheritor", "Shapeshifter", "Architect", "Archmage of Objects", "OOP Sovereign",
];

export const BADGES = {
  first_steps: { icon: "👣", name: "First Steps", desc: "Complete your first quest." },
  no_hints: { icon: "🧠", name: "Pure Mind", desc: "Complete 5 quests without hints." },
  stylist: { icon: "🎨", name: "Stylist", desc: "Earn the style bonus 5 times." },
  boss_slayer: { icon: "⚔️", name: "Boss Slayer", desc: "Defeat your first boss." },
  persistent: { icon: "🔁", name: "Never Give Up", desc: "Pass a quest after 5 or more failed checks." },
  scribe: { icon: "✍️", name: "Honest Scribe", desc: "Retype a revealed solution by hand." },
  streak3: { icon: "🔥", name: "On Fire", desc: "Play 3 days in a row." },
  streak7: { icon: "🌋", name: "Unstoppable", desc: "Play 7 days in a row." },
  warmup5: { icon: "☀️", name: "Early Riser", desc: "Finish 5 daily warm-ups." },
  halfway: { icon: "🏰", name: "Halfway There", desc: "Clear 4 worlds." },
  champion: { icon: "👑", name: "Champion of Pythonia", desc: "Defeat the final boss." },
};

function today() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}
function daysBetween(a, b) {
  return Math.round((new Date(b + "T00:00:00") - new Date(a + "T00:00:00")) / 86400000);
}

export function freshState(name = "") {
  return {
    version: SAVE_VERSION,
    name,
    createdAt: new Date().toISOString(),
    xp: 0,
    completed: {},   // nodeId -> {xp, hints, revealed, style, fails, at}
    bossStage: {},   // bossId -> stages cleared
    code: {},        // nodeId -> last code in the editor
    hintsSeen: {},   // nodeId -> number of hints opened
    fails: {},       // nodeId -> failed checks so far
    revealed: {},    // nodeId -> true when the solution was revealed
    streak: { count: 0, last: null },
    warmups: { done: 0, last: null },
    badges: [],
    muted: false,
    stats: { runs: 0, checks: 0 },
    certificate: null,
  };
}

let state = null;
const subs = new Set();

export function getState() { return state; }
export function hasSave() {
  try { return !!localStorage.getItem(SAVE_KEY); } catch { return false; }
}

export function load() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    state = raw ? migrate(JSON.parse(raw)) : null;
  } catch {
    state = null;
  }
  return state;
}

function migrate(s) {
  const base = freshState(s.name || "");
  return { ...base, ...s, stats: { ...base.stats, ...(s.stats || {}) }, streak: { ...base.streak, ...(s.streak || {}) }, warmups: { ...base.warmups, ...(s.warmups || {}) } };
}

export function save() {
  if (!state) return;
  try { localStorage.setItem(SAVE_KEY, JSON.stringify(state)); } catch { /* storage full or blocked */ }
  subs.forEach((fn) => fn(state));
}
export function subscribe(fn) { subs.add(fn); return () => subs.delete(fn); }

export function newGame(name) {
  state = freshState(name.trim() || "Adventurer");
  touchStreak();
  save();
  return state;
}

export function wipe() {
  try { localStorage.removeItem(SAVE_KEY); } catch { /* ignore */ }
  state = null;
}

// ---- levels
export function levelInfo(xp = state?.xp || 0) {
  // Level 2 needs 250 XP; each level after needs 20% more than the one before.
  // Finishing the whole game (about 6,500 XP) reaches level 11, the top rank.
  let level = 1, need = 250, floor = 0;
  while (xp >= floor + need) { floor += need; level++; need = Math.round(need * 1.2); }
  return { level, rank: RANKS[Math.min(level - 1, RANKS.length - 1)], into: xp - floor, need };
}

// ---- streak
export function touchStreak() {
  const t = today();
  const s = state.streak;
  if (s.last === t) return false;
  if (s.last && daysBetween(s.last, t) === 1) s.count += 1;
  else s.count = 1;
  s.last = t;
  if (s.count >= 3) award("streak3");
  if (s.count >= 7) award("streak7");
  save();
  return true;
}

// ---- badges
const badgeListeners = new Set();
export function onBadge(fn) { badgeListeners.add(fn); }
export function award(id) {
  if (!state || state.badges.includes(id)) return false;
  state.badges.push(id);
  badgeListeners.forEach((fn) => fn(BADGES[id]));
  return true;
}

// ---- completing things
export function addXp(n) {
  const before = levelInfo().level;
  state.xp += Math.max(0, Math.round(n));
  return levelInfo().level > before;
}

export function isDone(id) { return !!state?.completed[id]; }

export function warmupDoneToday() { return state.warmups.last === today(); }
export function finishWarmup(correct) {
  state.warmups.done += 1;
  state.warmups.last = today();
  if (state.warmups.done >= 5) award("warmup5");
  const levelled = addXp(correct * 10);
  save();
  return levelled;
}

// ---- export / import
export function exportJson() {
  return JSON.stringify({ game: "code-kingdom", exportedAt: new Date().toISOString(), save: state }, null, 2);
}
export function importJson(text) {
  let data;
  try { data = JSON.parse(text); } catch { throw new Error("That file isn't valid JSON."); }
  const s = data && data.game === "code-kingdom" ? data.save : null;
  if (!s || typeof s !== "object" || typeof s.xp !== "number" || typeof s.completed !== "object") {
    throw new Error("That file isn't a Code Kingdom save.");
  }
  state = migrate(s);
  save();
  return state;
}
