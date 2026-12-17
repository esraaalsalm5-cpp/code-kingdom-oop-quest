// All game content. Each world file exports one world object; see README "Quest format".
import w1 from "./world1.js";
import w2 from "./world2.js";
import w3 from "./world3.js";
import w4 from "./world4.js";
import w5 from "./world5.js";
import w6 from "./world6.js";
import w7 from "./world7.js";

export const WORLDS = [w1, w2, w3, w4, w5, w6, w7];

// Flat list of every playable node (quests then the boss, world by world).
export const NODES = [];
WORLDS.forEach((w, wi) => {
  w.quests.forEach((q, qi) => NODES.push({ ...q, type: "quest", world: w, worldIndex: wi, index: qi }));
  NODES.push({ ...w.boss, type: "boss", world: w, worldIndex: wi, index: w.quests.length });
});
const BY_ID = Object.fromEntries(NODES.map((n) => [n.id, n]));

export const nodeById = (id) => BY_ID[id];
export const FINAL_BOSS_ID = WORLDS[WORLDS.length - 1].boss.id;

// A node is open when the node before it is done. The first quest is always open.
export function isUnlocked(id, isDone) {
  const i = NODES.findIndex((n) => n.id === id);
  if (i <= 0) return i === 0;
  return isDone(NODES[i - 1].id);
}
export function worldUnlocked(w, isDone) {
  return isUnlocked(w.quests[0].id, isDone);
}
export function worldCleared(w, isDone) {
  return isDone(w.boss.id);
}
export function nextNode(isDone) {
  return NODES.find((n) => !isDone(n.id)) || null;
}

// Model solution for boss stage i: the full program after that stage.
export function bossStageSolution(boss, i) {
  return boss.solutions[i];
}
