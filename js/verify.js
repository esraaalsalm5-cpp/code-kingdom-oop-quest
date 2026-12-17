// Automatic content verifier (open verify.html). Uses the same Pyodide worker as the game.
import { NODES } from "../content/index.js";
import { warmUp, checkCode, runCode } from "./python.js";

const rows = document.getElementById("rows");
const summary = document.getElementById("summary");
const mark = (ok) => `<span class="${ok ? "ok" : "bad"}">${ok ? "✓" : "✗"}</span>`;
const esc = (s) => String(s).replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" }[c]));

function failures(res) {
  if (res.error) return res.error.message;
  return res.tests.filter((t) => !t.ok).map((t) => `${t.name}: ${t.msg}`).join("; ");
}

async function verifyQuest(q) {
  const sol = await checkCode(q.solution, q.tests);
  const start = await checkCode(q.starter, q.tests);
  let ex = { error: null };
  if (q.example) ex = await runCode(q.example);
  const notes = [];
  if (!sol.passed) notes.push("Solution: " + failures(sol));
  if (start.passed) notes.push("Starter passes the tests!");
  if (ex.error) notes.push("Example: " + ex.error.message);
  if (sol.passed && !sol.style?.bonus) notes.push("Style: " + (sol.style?.tips || []).join(" "));
  return { solOk: sol.passed, startOk: !start.passed, exOk: !ex.error, notes };
}

async function verifyBoss(b) {
  const notes = [];
  let solOk = true, startOk = true;
  for (let i = 0; i < b.stages.length; i++) {
    const tests = b.stages.slice(0, i + 1).map((s) => s.tests).join("\n\n");
    const res = await checkCode(b.solutions[i], tests);
    if (!res.passed) { solOk = false; notes.push(`Stage ${i + 1} solution: ${failures(res)}`); }
    const prev = i === 0 ? b.starter : b.solutions[i - 1];
    const before = await checkCode(prev, b.stages[i].tests);
    if (before.passed) { startOk = false; notes.push(`Stage ${i + 1} already passes with the previous code`); }
  }
  return { solOk, startOk, exOk: true, notes };
}

async function main() {
  const t0 = performance.now();
  await warmUp();
  summary.textContent = "Python ready. Verifying…";
  let pass = 0;
  const results = [];
  for (const n of NODES) {
    const r = n.type === "boss" ? await verifyBoss(n) : await verifyQuest(n);
    const ok = r.solOk && r.startOk && r.exOk;
    if (ok) pass++;
    results.push({ id: n.id, ok, ...r });
    const tr = document.createElement("tr");
    tr.innerHTML = `<td><code>${n.id}</code> ${esc(n.type === "boss" ? `${n.name} (${n.stages.length} stages)` : n.title)}</td>
      <td>${mark(r.solOk)}</td><td>${mark(r.startOk)}</td><td>${n.type === "boss" ? "-" : mark(r.exOk)}</td>
      <td class="muted">${esc(r.notes.join(" | "))}</td>`;
    rows.append(tr);
    summary.textContent = `Verifying… ${results.length} / ${NODES.length}`;
  }
  const secs = ((performance.now() - t0) / 1000).toFixed(1);
  summary.innerHTML = `${pass === NODES.length ? "✅" : "❌"} <strong>${pass} / ${NODES.length}</strong> nodes pass (${secs}s).`;
  window.verifyResult = { pass, total: NODES.length, results };
}

main().catch((err) => {
  summary.textContent = "Verifier crashed: " + err.message;
  window.verifyResult = { error: err.message };
});
