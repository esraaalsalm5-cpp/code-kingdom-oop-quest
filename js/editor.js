// Code editor: Monaco from the CDN, with a plain textarea fallback if it can't load.
// Ctrl+Enter runs the code; Ctrl+Shift+Enter checks it.
import { MONACO_BASE } from "./config.js";
import { toast } from "./ui.js";

let monacoPromise = null;

function loadMonaco() {
  if (monacoPromise) return monacoPromise;
  monacoPromise = new Promise((resolve, reject) => {
    window.MonacoEnvironment = {
      getWorkerUrl() {
        const src = `self.MonacoEnvironment={baseUrl:'${MONACO_BASE}'};importScripts('${MONACO_BASE}vs/base/worker/workerMain.js');`;
        return "data:text/javascript;charset=utf-8," + encodeURIComponent(src);
      },
    };
    const s = document.createElement("script");
    s.src = MONACO_BASE + "vs/loader.js";
    s.onload = () => {
      window.require.config({ paths: { vs: MONACO_BASE + "vs" } });
      window.require(["vs/editor/editor.main"], () => {
        const m = window.monaco;
        m.editor.defineTheme("kingdom", {
          base: "vs-dark",
          inherit: true,
          rules: [
            { token: "keyword", foreground: "ff7edb" },
            { token: "string", foreground: "ffd23f" },
            { token: "comment", foreground: "8a84a8", fontStyle: "italic" },
            { token: "number", foreground: "3bceac" },
          ],
          colors: {
            "editor.background": "#16142a",
            "editor.lineHighlightBackground": "#24203f",
            "editorLineNumber.foreground": "#5d5880",
            "editorCursor.foreground": "#ffd23f",
          },
        });
        resolve(m);
      }, reject);
    };
    s.onerror = () => reject(new Error("Monaco failed to load"));
    document.head.append(s);
    setTimeout(() => reject(new Error("Monaco timed out")), 20000);
  });
  monacoPromise.catch(() => { monacoPromise = null; });
  return monacoPromise;
}

export function preloadEditor() { loadMonaco().catch(() => {}); }

export async function createEditor(host, { value = "", onRun, onCheck, onChange } = {}) {
  host.innerHTML = "";
  let blockPaste = false;
  const blocked = () => toast("Pasting is off here: type the solution yourself so it sticks!", "warn");

  // Block paste and drag-drop at the container level (works for both editors).
  const stopPaste = (e) => { if (blockPaste) { e.preventDefault(); e.stopPropagation(); blocked(); } };
  host.addEventListener("paste", stopPaste, true);
  host.addEventListener("drop", stopPaste, true);
  const keys = (e) => {
    const pasteKey = ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "v") || (e.shiftKey && e.key === "Insert");
    if (blockPaste && pasteKey) {
      e.preventDefault();
      e.stopPropagation();
      blocked();
      return;
    }
    if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
      e.preventDefault();
      e.stopPropagation();
      if (e.shiftKey) onCheck?.(); else onRun?.();
    }
  };
  host.addEventListener("keydown", keys, true);

  try {
    const monaco = await loadMonaco();
    const ed = monaco.editor.create(host, {
      value,
      language: "python",
      theme: "kingdom",
      fontSize: 15,
      fontFamily: "'JetBrains Mono', Consolas, monospace",
      minimap: { enabled: false },
      automaticLayout: true,
      scrollBeyondLastLine: false,
      tabSize: 4,
      insertSpaces: true,
      renderWhitespace: "boundary",
      padding: { top: 10 },
      ariaLabel: "Python code editor",
    });
    ed.onDidChangeModelContent(() => onChange?.(ed.getValue()));
    // Safety net: if a paste still gets through (menu, drag, browser quirks), take it back out.
    ed.onDidPaste((e) => {
      if (!blockPaste) return;
      ed.executeEdits("no-paste", [{ range: e.range, text: "" }]);
      blocked();
    });
    return {
      kind: "monaco",
      getValue: () => ed.getValue(),
      setValue: (v) => ed.setValue(v),
      focus: () => ed.focus(),
      setBlockPaste(on) { blockPaste = on; ed.updateOptions({ contextmenu: !on }); },
      markLine(line) {
        const model = ed.getModel();
        monaco.editor.setModelMarkers(model, "kingdom", line ? [{
          startLineNumber: line, endLineNumber: line, startColumn: 1, endColumn: model.getLineMaxColumn(Math.min(line, model.getLineCount())),
          message: "Error here", severity: monaco.MarkerSeverity.Error,
        }] : []);
        if (line) ed.revealLineInCenter(line);
      },
      dispose: () => ed.dispose(),
    };
  } catch {
    return textareaEditor(host, value, onChange, () => blockPaste, (v) => { blockPaste = v; });
  }
}

function textareaEditor(host, value, onChange, _get, setBlock) {
  const ta = document.createElement("textarea");
  ta.className = "fallback-editor";
  ta.spellcheck = false;
  ta.value = value;
  ta.setAttribute("aria-label", "Python code editor");
  ta.addEventListener("input", () => onChange?.(ta.value));
  ta.addEventListener("keydown", (e) => {
    if (e.key === "Tab") {
      e.preventDefault();
      const { selectionStart: s, selectionEnd: en } = ta;
      ta.setRangeText("    ", s, en, "end");
      onChange?.(ta.value);
    } else if (e.key === "Enter" && !e.ctrlKey && !e.metaKey) {
      // keep indentation, add a level after a colon
      e.preventDefault();
      const s = ta.selectionStart;
      const lineStart = ta.value.lastIndexOf("\n", s - 1) + 1;
      const line = ta.value.slice(lineStart, s);
      let indent = line.match(/^\s*/)[0];
      if (line.trimEnd().endsWith(":")) indent += "    ";
      ta.setRangeText("\n" + indent, s, ta.selectionEnd, "end");
      onChange?.(ta.value);
    }
  });
  host.append(ta);
  host.classList.add("has-fallback");
  return {
    kind: "textarea",
    getValue: () => ta.value,
    setValue: (v) => { ta.value = v; },
    focus: () => ta.focus(),
    setBlockPaste: setBlock,
    markLine() {},
    dispose: () => ta.remove(),
  };
}
