// The editor + Run/Check buttons + output panel, shared by quests and bosses.
import * as S from "../state.js";
import { el, esc } from "../ui.js";
import { play } from "../sound.js";
import { createEditor } from "../editor.js";
import { runCode, checkCode } from "../python.js";

export function buildWorkspace({ code, starter, onChange, getTests, onChecked, checkLabel = "Check" }) {
  const host = el("div", { class: "editor-host" });
  const out = el("div", { class: "output", tabindex: "0", "aria-live": "polite", "aria-label": "Program output" },
    el("div", { class: "out-placeholder" }, "Press Run (Ctrl+Enter) to see what your code prints. Press Check (Ctrl+Shift+Enter) when you think the task is done."));
  const testsBox = el("div", { class: "tests", hidden: true, "aria-live": "polite" });
  const tabOut = el("button", { class: "tab active", onclick: () => showTab("out") }, "Output");
  const tabTests = el("button", { class: "tab", onclick: () => showTab("tests") }, "Tests");
  const runBtn = el("button", { class: "btn btn-run", title: "Run (Ctrl+Enter)", onclick: () => run() }, "▶ Run", el("kbd", {}, "Ctrl+Enter"));
  const checkBtn = el("button", { class: "btn btn-gold btn-check", title: "Check (Ctrl+Shift+Enter)", onclick: () => check() }, `✓ ${checkLabel}`, el("kbd", {}, "Ctrl+Shift+Enter"));
  const resetBtn = el("button", { class: "btn btn-ghost", title: "Reset the code to the starter", "aria-label": "Reset code", onclick: () => reset() }, "↺ Reset");
  let editor = null;
  let busy = false;

  function showTab(which) {
    tabOut.classList.toggle("active", which === "out");
    tabTests.classList.toggle("active", which === "tests");
    out.hidden = which !== "out";
    testsBox.hidden = which !== "tests";
  }

  function setBusy(b, label) {
    busy = b;
    runBtn.disabled = b;
    checkBtn.disabled = b;
    if (b) { out.innerHTML = ""; out.append(el("div", { class: "out-running" }, el("span", { class: "spinner" }), label)); }
  }

  function renderOutput(res) {
    out.innerHTML = "";
    if (res.stdout) out.append(el("pre", { class: "stdout" }, res.stdout));
    if (res.error) {
      out.append(el("div", { class: "err" },
        el("div", { class: "err-msg" }, (res.error.line ? `Line ${res.error.line}: ` : "") + res.error.message),
        res.error.tip ? el("div", { class: "err-tip" }, "💡 " + res.error.tip) : null));
    }
    if (!res.stdout && !res.error) out.append(el("div", { class: "out-placeholder" }, "(Your code ran without printing anything.)"));
    editor?.markLine(res.error?.line || null);
  }

  async function run() {
    if (busy || !editor) return;
    play("run");
    S.getState().stats.runs++;
    showTab("out");
    setBusy(true, "Running…");
    try {
      renderOutput(await runCode(editor.getValue()));
    } catch (err) {
      renderOutput({ stdout: "", error: { message: err.message, tip: "Reload the page if Python doesn't recover." } });
    } finally {
      setBusy(false);
      S.save();
    }
  }

  async function check() {
    if (busy || !editor) return;
    play("run");
    S.getState().stats.checks++;
    setBusy(true, "Checking your code against the tests…");
    let res;
    try {
      res = await checkCode(editor.getValue(), getTests());
    } catch (err) {
      res = { stdout: "", error: { message: err.message }, tests: [], passed: false };
    }
    setBusy(false);
    renderOutput(res);
    testsBox.innerHTML = "";
    if (res.error) {
      testsBox.append(el("div", { class: "test-row fail" }, el("span", { class: "t-icon" }, "✗"), el("span", {}, "Your code has an error, so the tests couldn't run. See the Output tab.")));
      showTab("out");
    } else {
      const passedN = res.tests.filter((t) => t.ok).length;
      testsBox.append(el("div", { class: `tests-summary ${res.passed ? "pass" : "fail"}` }, `${passedN} / ${res.tests.length} tests passed`));
      res.tests.forEach((t) => testsBox.append(el("div", { class: `test-row ${t.ok ? "pass" : "fail"}` },
        el("span", { class: "t-icon" }, t.ok ? "✓" : "✗"),
        el("div", {}, el("div", { class: "t-name" }, (t.hidden ? "🔒 Hidden test: " : "") + t.name),
          !t.ok && t.msg ? el("div", { class: "t-msg", html: esc(t.msg) }) : null))));
      if (res.style && res.passed) {
        testsBox.append(el("div", { class: `style-box ${res.style.bonus ? "bonus" : ""}` },
          res.style.bonus ? "🎨 Style bonus! Your classes have docstrings and good names." : "🎨 Style tips (fix these for a bonus next time):",
          res.style.tips.length ? el("ul", {}, res.style.tips.map((t) => el("li", {}, t))) : null));
      }
      showTab("tests");
    }
    S.save();
    onChecked?.(res);
  }

  function reset() {
    if (!editor) return;
    if (editor.getValue() !== starter && !confirm("Reset your code back to the starter? Your changes will be lost.")) return;
    editor.setValue(starter);
    onChange?.(starter);
  }

  const node = el("section", { class: "workspace" },
    el("div", { class: "editor-wrap" }, host, el("div", { class: "editor-loading" }, "Loading editor…")),
    el("div", { class: "toolbar" }, runBtn, checkBtn, el("span", { class: "spacer" }), resetBtn),
    el("div", { class: "out-wrap" },
      el("div", { class: "tabs", role: "tablist" }, tabOut, tabTests),
      out, testsBox));

  const ready = createEditor(host, { value: code, onRun: run, onCheck: check, onChange }).then((ed) => {
    editor = ed;
    node.querySelector(".editor-loading")?.remove();
    return ed;
  });

  return {
    node, ready, run, check,
    get editor() { return editor; },
    showOutput(text, err) { showTab("out"); renderOutput({ stdout: text, error: err }); },
    setBusy,
    dispose() { editor?.dispose(); },
  };
}
