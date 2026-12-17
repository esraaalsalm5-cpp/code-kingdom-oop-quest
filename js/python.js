// Talks to the Pyodide worker. If code runs too long (an infinite loop),
// the worker is killed and a fresh one is started.
import { PYODIDE_BASE, RUN_TIMEOUT_MS } from "./config.js";

let worker = null;
let nextId = 1;
const pending = new Map();
let readyPromise = null;
const listeners = new Set();
export let status = "idle"; // idle | loading | ready | error

function setStatus(s) {
  status = s;
  listeners.forEach((fn) => fn(s));
}
export function onStatus(fn) {
  listeners.add(fn);
  fn(status);
  return () => listeners.delete(fn);
}

function spawn() {
  worker = new Worker(new URL("./pyworker.js", import.meta.url));
  worker.onmessage = (e) => {
    const p = pending.get(e.data.id);
    if (!p) return;
    pending.delete(e.data.id);
    clearTimeout(p.timer);
    if (e.data.fatal) p.reject(new Error(e.data.fatal));
    else p.resolve(e.data.result);
  };
  worker.onerror = (e) => {
    pending.forEach((p) => { clearTimeout(p.timer); p.reject(new Error(e.message || "Python worker crashed")); });
    pending.clear();
  };
  readyPromise = send("init", {}, 120000).then(
    () => setStatus("ready"),
    (err) => { setStatus("error"); readyPromise = null; worker.terminate(); worker = null; throw err; }
  );
  setStatus("loading");
}

function send(kind, payload, timeout) {
  const id = nextId++;
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => {
      pending.delete(id);
      if (kind !== "init") restart();
      reject(new Error(kind === "init"
        ? "Python took too long to load. Check your internet connection and reload."
        : "TIMEOUT"));
    }, timeout);
    pending.set(id, { resolve, reject, timer });
    worker.postMessage({ id, kind, base: PYODIDE_BASE, ...payload });
  });
}

function restart() {
  if (worker) worker.terminate();
  pending.forEach((p) => { clearTimeout(p.timer); p.reject(new Error("TIMEOUT")); });
  pending.clear();
  worker = null;
  readyPromise = null;
  spawn();
}

export function warmUp() {
  if (!worker) spawn();
  return readyPromise;
}

async function call(kind, payload) {
  if (!worker || !readyPromise) spawn();
  await readyPromise;
  try {
    return await send(kind, payload, RUN_TIMEOUT_MS);
  } catch (err) {
    if (err.message === "TIMEOUT") {
      return {
        stdout: "",
        error: {
          message: "Your code ran for more than " + RUN_TIMEOUT_MS / 1000 + " seconds, so I stopped it.",
          line: null,
          tip: "Look for a while loop that never ends, or a method that keeps calling itself.",
        },
        tests: [],
        passed: false,
      };
    }
    throw err;
  }
}

export const runCode = (code) => call("run", { code });
export const checkCode = (code, tests) => call("check", { code, tests });
