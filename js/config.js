// Where the game loads its two big libraries from. Both come from the jsDelivr CDN.
export const PYODIDE_BASE = "https://cdn.jsdelivr.net/npm/pyodide@0.27.8/";
export const MONACO_BASE = "https://cdn.jsdelivr.net/npm/monaco-editor@0.52.2/min/";

// How long a single Run or Check may take before we stop it (infinite loops).
export const RUN_TIMEOUT_MS = 10000;

// Save slot in localStorage.
export const SAVE_KEY = "codeKingdom.save.v1";
export const SAVE_VERSION = 1;
