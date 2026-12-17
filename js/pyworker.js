// Web Worker that owns Pyodide. The page sends {id, kind, code, tests};
// we answer with {id, result} or {id, fatal}.
let ready = null;

function boot(base) {
  if (!ready) {
    ready = (async () => {
      importScripts(base + "pyodide.js");
      const py = await loadPyodide({ indexURL: base });
      const src = await (await fetch(new URL("../py/grader.py", self.location.href))).text();
      py.FS.writeFile("/home/pyodide/grader.py", src);
      py.runPython("import sys; sys.path.insert(0, '/home/pyodide'); import grader");
      return py;
    })();
  }
  return ready;
}

self.onmessage = async (e) => {
  const { id, kind, code, tests, base } = e.data;
  try {
    const py = await boot(base);
    if (kind === "init") {
      self.postMessage({ id, result: { ok: true } });
      return;
    }
    const grader = py.pyimport("grader");
    let json;
    if (kind === "run") json = grader.run_plain(code);
    else json = grader.run_tests(code, tests);
    grader.destroy();
    self.postMessage({ id, result: JSON.parse(json) });
  } catch (err) {
    self.postMessage({ id, fatal: String(err && err.message ? err.message : err) });
  }
};
