"""Code Kingdom grader.

Runs a player's code in a fresh namespace, then runs a quest's hidden tests
against it. Everything here executes inside Pyodide in a Web Worker.
"""
import ast
import builtins
import io
import json
import re
import sys
import traceback

MAX_OUTPUT = 20000


class _Capture(io.StringIO):
    def write(self, s):
        if self.tell() > MAX_OUTPUT:
            return len(s)
        return super().write(s)


def _no_input(*_args, **_kwargs):
    raise RuntimeError(
        "input() is switched off in Code Kingdom: give your values directly in the code instead."
    )


def _friendly_error(exc, code_name="main.py"):
    """Turn an exception into a short, beginner-friendly message."""
    tb = traceback.extract_tb(exc.__traceback__)
    line = None
    for frame in tb:
        if frame.filename == code_name:
            line = frame.lineno
    if isinstance(exc, SyntaxError):
        line = exc.lineno
        msg = f"SyntaxError: {exc.msg}"
    else:
        msg = f"{type(exc).__name__}: {exc}"
    tips = {
        "NameError": "Check spelling and capital letters, and that you defined it before using it.",
        "AttributeError": "The object doesn't have that attribute or method. Did you set it with self.name = ... in __init__?",
        "TypeError": "Check how many arguments you pass. Methods need self as their first parameter.",
        "IndentationError": "Python uses indentation: the body of a class or def must be indented by 4 spaces.",
        "SyntaxError": "Look for a missing colon, bracket or quote on this line or the one before.",
        "RecursionError": "A method is calling itself forever. In a property, store the value in self._name, not self.name.",
        "ZeroDivisionError": "You divided by zero somewhere.",
        "KeyError": "That key isn't in the dictionary.",
        "IndexError": "The list doesn't have an item at that position.",
    }
    tip = tips.get(type(exc).__name__, "")
    return {"message": msg, "line": line, "tip": tip}


def run_code(code):
    """Run code like the Run button does. Returns (namespace, stdout, error)."""
    ns = {"__name__": "__main__", "__builtins__": builtins}
    out = _Capture()
    old_out, old_input = sys.stdout, builtins.input
    sys.stdout = out
    builtins.input = _no_input
    err = None
    try:
        exec(compile(code, "main.py", "exec"), ns)
    except BaseException as exc:  # noqa: BLE001 - we want to report anything
        if isinstance(exc, KeyboardInterrupt):
            raise
        err = _friendly_error(exc)
    finally:
        sys.stdout = old_out
        builtins.input = old_input
    return ns, out.getvalue(), err


# ---------------------------------------------------------------- test helpers
class TestFail(Exception):
    pass


class Ctx:
    """Helpers given to every quest test as the variable `k`."""

    def __init__(self, ns, out, code):
        self.ns = ns
        self.out = out
        self.code = code
        self._tree = None

    # --- looking things up
    def cls(self, name):
        obj = self.ns.get(name)
        if obj is None:
            raise TestFail(f"I can't find a class called {name}. Check the spelling and capital letters.")
        if not isinstance(obj, type):
            raise TestFail(f"{name} exists, but it isn't a class.")
        return obj

    def func(self, name):
        obj = self.ns.get(name)
        if obj is None or not callable(obj):
            raise TestFail(f"I can't find a function called {name}.")
        return obj

    def var(self, name):
        if name not in self.ns:
            raise TestFail(f"I can't find a variable called {name}.")
        return self.ns[name]

    def has_method(self, cls, name):
        if not callable(getattr(cls, name, None)):
            raise TestFail(f"{cls.__name__} needs a method called {name}().")
        return getattr(cls, name)

    def make(self, cls, *args, **kwargs):
        try:
            return cls(*args, **kwargs)
        except TestFail:
            raise
        except Exception as exc:  # noqa: BLE001
            shown = ", ".join([repr(a) for a in args] + [f"{k}={v!r}" for k, v in kwargs.items()])
            raise TestFail(f"Creating {cls.__name__}({shown}) failed: {type(exc).__name__}: {exc}")

    def call(self, fn, *args, **kwargs):
        name = getattr(fn, "__name__", "the method")
        try:
            return fn(*args, **kwargs)
        except TestFail:
            raise
        except Exception as exc:  # noqa: BLE001
            raise TestFail(f"Calling {name}() failed: {type(exc).__name__}: {exc}")

    def printed(self, fn, *args, **kwargs):
        """Call fn and return what it printed."""
        buf = io.StringIO()
        old = sys.stdout
        sys.stdout = buf
        try:
            result = self.call(fn, *args, **kwargs)
        finally:
            sys.stdout = old
        return buf.getvalue(), result

    def raises(self, exc_type, fn, *args, **kwargs):
        try:
            fn(*args, **kwargs)
        except exc_type as exc:
            return exc
        except Exception as exc:  # noqa: BLE001
            raise TestFail(
                f"Expected {exc_type.__name__}, but got {type(exc).__name__}: {exc}"
            )
        raise TestFail(f"Expected {exc_type.__name__} to be raised, but nothing was raised.")

    # --- checking
    def eq(self, actual, expected, what="the value"):
        if actual != expected:
            raise TestFail(f"Expected {what} to be {expected!r}, but got {actual!r}.")

    def ok(self, cond, msg):
        if not cond:
            raise TestFail(msg)

    def out_has(self, *parts):
        low = self.out.lower()
        for p in parts:
            if str(p).lower() not in low:
                raise TestFail(f"Your program's output should include {str(p)!r}.")

    @property
    def tree(self):
        if self._tree is None:
            self._tree = ast.parse(self.code)
        return self._tree

    def class_node(self, name):
        for node in ast.walk(self.tree):
            if isinstance(node, ast.ClassDef) and node.name == name:
                return node
        raise TestFail(f"I can't find class {name} in your code.")

    def uses(self, pattern):
        """True if the code (without comments) matches the regex."""
        code = "\n".join(l.split("#", 1)[0] for l in self.code.splitlines())
        return re.search(pattern, code) is not None

    def private_attr(self, obj, name):
        """Read a name-mangled private attribute such as __balance."""
        mangled = f"_{type(obj).__name__}{name}"
        for klass in type(obj).__mro__:
            key = f"_{klass.__name__}{name}"
            if key in vars(obj):
                return vars(obj)[key]
        if mangled in vars(obj):
            return vars(obj)[mangled]
        raise TestFail(f"I can't find the private attribute {name} on the object.")


def run_tests(code, tests_src):
    """Run student code then tests. tests_src defines functions decorated with @test."""
    ns, out, err = run_code(code)
    result = {"stdout": out, "error": err, "tests": [], "passed": False, "style": None}
    if err:
        return json.dumps(result)

    registry = []

    def test(description, hidden=False):
        def deco(fn):
            registry.append((description, hidden, fn))
            return fn
        return deco

    test_ns = {"test": test, "TestFail": TestFail}
    exec(compile(tests_src, "tests.py", "exec"), test_ns)
    k = Ctx(ns, out, code)
    all_ok = True
    for description, hidden, fn in registry:
        entry = {"name": description, "hidden": hidden, "ok": True, "msg": ""}
        buf = io.StringIO()
        old = sys.stdout
        sys.stdout = buf
        try:
            fn(k)
        except TestFail as exc:
            entry["ok"] = False
            entry["msg"] = str(exc)
        except AssertionError as exc:
            entry["ok"] = False
            entry["msg"] = str(exc) or "A check failed."
        except Exception as exc:  # noqa: BLE001
            entry["ok"] = False
            entry["msg"] = f"Your code raised {type(exc).__name__}: {exc}"
        finally:
            sys.stdout = old
        if not entry["ok"]:
            all_ok = False
        result["tests"].append(entry)
    result["passed"] = all_ok and bool(registry)
    result["style"] = style_check(code)
    return json.dumps(result)


# ---------------------------------------------------------------- style bonus
PASCAL = re.compile(r"^_?[A-Z][A-Za-z0-9]*$")
SNAKE = re.compile(r"^_{0,2}[a-z][a-z0-9_]*_{0,2}$")


def style_check(code):
    """Look at the code with ast and return tips plus whether it earns the style bonus."""
    try:
        tree = ast.parse(code)
    except SyntaxError:
        return {"bonus": False, "tips": ["Fix the syntax error first."]}
    tips = []
    classes = [n for n in ast.walk(tree) if isinstance(n, ast.ClassDef)]
    for c in classes:
        if not PASCAL.match(c.name):
            tips.append(f"Class names use PascalCase: try {c.name[:1].upper() + c.name[1:]} instead of {c.name}.")
        if not ast.get_docstring(c):
            tips.append(f'Add a docstring to class {c.name}: a line like """What this class represents.""" right under it.')
        for item in c.body:
            if isinstance(item, ast.FunctionDef):
                if not SNAKE.match(item.name):
                    tips.append(f"Method names use snake_case: {item.name} should be lower_case_with_underscores.")
                if not item.args.args and not any(
                    isinstance(d, ast.Name) and d.id == "staticmethod" for d in item.decorator_list
                ):
                    tips.append(f"Method {item.name} has no self parameter.")
    for n in ast.walk(tree):
        if isinstance(n, ast.ExceptHandler) and n.type is None:
            tips.append("Avoid a bare except: name the error you expect, e.g. except ValueError:.")
        if isinstance(n, ast.FunctionDef) and len(n.body) > 25:
            tips.append(f"{n.name} is quite long. Could it be split into smaller methods?")
    seen = []
    for t in tips:
        if t not in seen:
            seen.append(t)
    return {"bonus": bool(classes) and not seen, "tips": seen[:5]}


def run_plain(code):
    ns, out, err = run_code(code)
    return json.dumps({"stdout": out, "error": err})
