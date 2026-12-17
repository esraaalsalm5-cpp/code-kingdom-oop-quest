# Code Kingdom: The OOP Quest

A browser game for learning **object-oriented programming in Python**, made for BTEC IT students. Travel through 7 worlds, write real Python in the browser, beat a boss at the end of each world, and finish with a Certificate of Mastery.

- **7 worlds, 34 quests, 7 bosses.** The final boss is a 5-stage school management system for the Academy of Pythonia.
- **Real Python** runs in your browser with [Pyodide](https://pyodide.org). There's no server, no account and no AI.
- **Your progress is saved on your device**, in your browser's localStorage. You can export it to a JSON file and import it again.

## Running the game

The game is a static website, but it must be opened through a small local web server. Opening `index.html` by double-clicking won't work, because browsers block modules and Web Workers on `file://` pages.

**On Windows, the easy way:** double-click **`start-game.bat`**. It starts the server and opens the game in your browser. Keep its window open while you play.

Or, from this folder, run **one** of these:

```bash
py -m http.server 8000        # Windows, with Python installed
python3 -m http.server 8000   # macOS / Linux
npx serve -l 8000             # if you have Node.js instead
```

Then open **http://localhost:8000** in Chrome, Edge or Firefox.

You need an internet connection: Python (Pyodide), the code editor (Monaco) and the fonts load from the jsDelivr CDN. The first load takes a few seconds while Python downloads; after that your browser caches it.

## How to play

1. Press **New game** and enter your name (it goes on your certificate).
2. On the **map**, pick the next quest. Each quest has a story, a lesson (often with a UML diagram), an example you can run, and a task.
3. Write your code in the editor:
   - **Run** (`Ctrl+Enter`): runs your code and shows what it prints.
   - **Check** (`Ctrl+Shift+Enter`): runs the quest's tests. Some tests are hidden, so make your code work in general rather than for one example.
4. Stuck? Open **hints** one at a time (each costs 15% of the quest's XP). **Reveal solution** shows a model answer, but then you must type it in yourself (pasting is switched off), and the quest gives 30% XP.
5. Beat the **boss** at the end of each world to open the next one. Bosses have several stages in one program; each **Attack** re-checks all the stages so far.

Also in the game:
- **XP, levels and ranks**, from Code Peasant up to OOP Sovereign.
- A **style bonus** (+25 XP) when your classes have docstrings and follow Python naming conventions.
- A **daily warm-up**: 3 quick questions on topics you've finished, worth 10 XP each.
- A **day streak** 🔥 and **11 badges**.
- **Codex**: a searchable glossary of every concept you've unlocked.
- **Profile**: your stats, badges, and save export, import and reset.
- **Certificate of Mastery**: after the final boss, download it as a PNG or use *Print / Save as PDF*.
- A sound on/off button in the top bar.

## The worlds

| # | World | Topic |
|---|-------|-------|
| 1 | Village of Classes | Classes, objects, `__init__`, methods, state |
| 2 | Fortress of Encapsulation | Private attributes, getters/setters, `@property`, class attributes |
| 3 | Forest of Inheritance | Subclasses, `super()`, overriding, `isinstance`, multi-level inheritance |
| 4 | Shapeshifter Caves | Polymorphism, duck typing, `__str__`/`__repr__`, operator overloading, container methods |
| 5 | Tower of Abstraction | `ABC` and `@abstractmethod`, template methods, `@classmethod`, `@staticmethod`, hiding complexity |
| 6 | Realm of Bonds | Composition, aggregation, association, reading UML class diagrams |
| 7 | Academy of Pythonia | Exceptions, custom exceptions, `try`/`except`, sorting objects, dataclasses, final capstone |

## How grading works

All grading happens in your browser:

1. Your code runs in a fresh Python namespace inside a **Web Worker**, so a stuck program can't freeze the page. Anything that runs longer than 10 seconds (such as an infinite loop) is stopped, and Python restarts automatically.
2. The quest's tests (`py/grader.py`) then inspect the classes, objects and output your code produced, and give a plain-English message for each failure. Some tests are **hidden**: you see their name, not their code.
3. When every test passes, the grader reads your code with Python's `ast` module to award the **style bonus**. It checks for PascalCase class names, snake_case method names, class docstrings and no bare `except:`.

## Checking the content

Open **http://localhost:8000/verify.html**. It runs every quest and boss stage in real Pyodide and checks three things: the model solution passes its tests, the starter code fails them, and every example runs without errors. All 41 nodes should pass.

## Project structure

```
index.html            the game page
verify.html           automatic content verifier
css/style.css         all styling (pixel-fantasy theme, tuned for 1366x768 and up)
py/grader.py          runs player code, the test helpers, the style checker
js/
  main.js             boot, top bar, screen switching
  config.js           CDN versions, run timeout, save key
  state.js            save data, XP/levels, streaks, badges, export/import
  python.js           talks to the Pyodide worker (timeouts, restarts)
  pyworker.js         the Web Worker that loads Pyodide and grader.py
  editor.js           Monaco editor (textarea fallback), shortcuts, paste blocking
  sound.js            sound effects made with the Web Audio API
  ui.js               DOM helpers, mini-markdown, code highlighting, UML diagrams, toasts, confetti
  verify.js           the verifier's logic
  screens/            title, map, quest, boss, workspace, profile, codex, warmup, certificate
content/
  index.js            world order, unlock rules
  world1.js … world7.js   one file per world
```

## Quest format

Each world file exports one object:

```js
{
  id: "w1", name: "Village of Classes", topic: "Classes & Objects",
  emoji: "🏘️", color: "#3bceac",
  npc: { emoji: "🧓", name: "Elder Bram" },
  intro: "Markdown shown on the map",
  quests: [ /* quest objects */ ],
  boss: { /* boss object */ },
}
```

A **quest**:

```js
{
  id: "w1q1",                 // unique
  title: "The Lost Blueprint",
  xp: 100,
  story: "markdown",          // what the world's character says
  lesson: "markdown",         // supports ```code blocks```, `code`, **bold**, lists, "> tips"
  uml: { classes: [...], links: [...] },   // optional diagram (see ui.js `uml`)
  example: "python",          // optional, with a Run example button
  task: "markdown",
  starter: "python",          // what the editor starts with (must FAIL the tests)
  solution: "python",         // model answer (must PASS the tests)
  tests: "python",            // see below
  hints: ["…", "…", "…"],     // three hints, gentle to specific
  quiz: { q, options: [...], answer: 0, why },   // used by the daily warm-up
  codex: [{ term, def }],     // glossary entries unlocked by the quest
}
```

**Tests** are Python functions marked with `@test("description")`, or `@test("description", hidden=True)`. Each one receives `k`, a helper object:

```python
@test("greet() returns the right text")
def t1(k):
    v = k.make(k.cls("Villager"), "Mira", "baker")   # build an object with friendly errors
    k.eq(k.call(v.greet), "Hello, I'm Mira the baker!", "Mira's greeting")
```

Helpers include `k.cls`, `k.func`, `k.var`, `k.make`, `k.call`, `k.printed`, `k.raises`, `k.eq`, `k.ok`, `k.out_has`, `k.uses` (regex on the code), `k.private_attr` and `k.class_node` (ast). Raise `TestFail("message")` for a custom failure.

A **boss** has `id`, `name`, `emoji`, `xp`, `story`, `starter`, `outro`, a list of `stages` (each with `title`, `task`, `hints` and `tests`) and `solutions`: the full program after each stage. Each attack runs the tests of every stage up to the current one.

## Saving and privacy

Everything stays in your browser: nothing is sent anywhere. Clearing your browser data deletes your progress, so use **Profile → Export save** now and then to keep a backup file. **Import save** restores it on any computer.
