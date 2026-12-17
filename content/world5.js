// World 5: Tower of Abstraction (ABCs, abstract methods, classmethods, staticmethods, hiding complexity)
const py = String.raw;

const world = {
  id: "w5",
  name: "Tower of Abstraction",
  topic: "Abstraction",
  emoji: "🗼",
  color: "#ff9f1c",
  npc: { emoji: "🧙", name: "Archmage Lumen" },
  intro: py`At the top of the **Tower of Abstraction**, Archmage Lumen designs spells without worrying about every detail. **Abstraction** means showing only what matters and hiding the rest. You'll write abstract classes that set rules for their children, and simple interfaces that hide complicated machinery.`,
  quests: [
    {
      id: "w5q1",
      title: "Blueprints That Can't Be Built",
      xp: 160,
      story: py`"An apprentice tried to build a plain *Shape*. What shape? It has no area! Some classes are only **ideas**: they exist to be inherited from, never built directly."`,
      lesson: py`An **abstract class** is a class you can't create objects from. It defines what its children **must** do.

\`\`\`
from abc import ABC, abstractmethod

class Animal(ABC):
    @abstractmethod
    def sound(self):
        pass

class Cat(Animal):
    def sound(self):
        return "Meow"

Cat()      # fine
Animal()   # TypeError: Can't instantiate abstract class
\`\`\`

- Inherit from \`ABC\` (Abstract Base Class).
- Mark required methods with \`@abstractmethod\`.
- A subclass that doesn't implement **every** abstract method is still abstract and can't be built either.`,
      uml: {
        classes: [
          { name: "Shape", abstract: true, x: 60, y: 0, attrs: [], methods: ["+ area(): float {abstract}"], w: 210 },
          { name: "Rectangle", x: 0, y: 140, attrs: ["+ width", "+ height"], methods: ["+ area(): float"], w: 150 },
          { name: "Circle", x: 180, y: 140, attrs: ["+ radius"], methods: ["+ area(): float"], w: 150 },
        ],
        links: [{ from: "Rectangle", to: "Shape", kind: "inherit" }, { from: "Circle", to: "Shape", kind: "inherit" }],
      },
      example: py`from abc import ABC, abstractmethod


class Instrument(ABC):
    """Any musical instrument."""

    @abstractmethod
    def play(self):
        pass


class Flute(Instrument):
    """A woodwind instrument."""

    def play(self):
        return "Toot!"


print(Flute().play())
try:
    Instrument()
except TypeError as e:
    print("Error:", e)`,
      task: py`1. Import \`ABC\` and \`abstractmethod\`.
2. Create an **abstract** class \`Shape(ABC)\` with an abstract method \`area()\`.
3. Create \`Rectangle(Shape)\` with \`width\` and \`height\` and \`Circle(Shape)\` with \`radius\` (area = \`3.14159 * radius ** 2\`), both implementing \`area()\`.`,
      starter: py`class Shape:
    """Any 2D shape."""

    def area(self):
        return 0
`,
      solution: py`from abc import ABC, abstractmethod


class Shape(ABC):
    """Any 2D shape."""

    @abstractmethod
    def area(self):
        pass


class Rectangle(Shape):
    """A rectangle."""

    def __init__(self, width, height):
        self.width = width
        self.height = height

    def area(self):
        return self.width * self.height


class Circle(Shape):
    """A circle."""

    def __init__(self, radius):
        self.radius = radius

    def area(self):
        return 3.14159 * self.radius ** 2


print(Rectangle(3, 4).area())`,
      tests: py`@test("Shape is abstract: Shape() raises TypeError")
def t1(k):
    S = k.cls("Shape")
    k.raises(TypeError, S)

@test("area is an abstract method of Shape")
def t2(k):
    k.ok("area" in getattr(k.cls("Shape"), "__abstractmethods__", ()), "Mark area with @abstractmethod.")

@test("Rectangle and Circle are real shapes")
def t3(k):
    S = k.cls("Shape")
    r, c = k.make(k.cls("Rectangle"), 3, 4), k.make(k.cls("Circle"), 1)
    k.ok(isinstance(r, S) and isinstance(c, S), "Rectangle and Circle should inherit from Shape.")
    k.eq(k.call(r.area), 12, "Rectangle(3, 4).area()")
    k.ok(abs(k.call(c.area) - 3.14159) < 1e-6, "Circle(1).area() should be 3.14159.")

@test("A shape that forgets area() can't be built", hidden=True)
def t4(k):
    class Blob(k.cls("Shape")):
        pass
    k.raises(TypeError, Blob)`,
      hints: [
        "First line: `from abc import ABC, abstractmethod`.",
        "`class Shape(ABC):` and put `@abstractmethod` right above `def area(self):` with `pass` as its body.",
        "Each subclass needs `__init__` to store its sizes and its own `area` that returns a number.",
      ],
      quiz: {
        q: "What happens if you call `Shape()` when Shape has an abstract method?",
        options: ["TypeError: abstract classes can't be instantiated", "You get a Shape with area 0", "Python ignores the abstract method", "The program asks for an area"],
        answer: 0,
        why: "Abstract classes are templates. Python refuses to build objects from them.",
      },
      codex: [
        { term: "abstract class (ABC)", def: "A class that can't be instantiated, used as a template. `class Shape(ABC):` from the `abc` module." },
        { term: "@abstractmethod", def: "Marks a method every subclass *must* implement. Until it does, the subclass can't be built." },
      ],
    },
    {
      id: "w5q2",
      title: "The Traveller's Contract",
      xp: 160,
      story: py`"Every vehicle in Pythonia must promise to \`move()\`. In return, the parent gives them a free \`journey()\` method that *uses* \`move()\`, whatever that turns out to be."`,
      lesson: py`An abstract class can mix **abstract** methods (the contract) with **concrete** ones (shared code that relies on the contract).

\`\`\`
from abc import ABC, abstractmethod

class Worker(ABC):
    def __init__(self, name):
        self.name = name

    @abstractmethod
    def task(self):
        pass

    def daily_report(self):          # concrete: uses the abstract one
        return f"{self.name} spent the day: {self.task()}"

class Baker(Worker):
    def task(self):
        return "baking bread"
\`\`\`

\`Baker("Mo").daily_report()\` gives \`"Mo spent the day: baking bread"\`. The parent wrote the report once; each child only fills in the gap. This is sometimes called the *template method* pattern.`,
      uml: {
        classes: [
          { name: "Vehicle", abstract: true, x: 60, y: 0, attrs: ["+ name: str"], methods: ["+ move(): str {abstract}", "+ journey(distance): str"], w: 230 },
          { name: "Horse", x: 0, y: 150, attrs: [], methods: ["+ move(): str"], w: 140 },
          { name: "Boat", x: 210, y: 150, attrs: [], methods: ["+ move(): str"], w: 140 },
        ],
        links: [{ from: "Horse", to: "Vehicle", kind: "inherit" }, { from: "Boat", to: "Vehicle", kind: "inherit" }],
      },
      example: py`from abc import ABC, abstractmethod


class Greeter(ABC):
    """Greets people in some language."""

    @abstractmethod
    def hello(self):
        pass

    def greet(self, name):
        return f"{self.hello()}, {name}!"


class French(Greeter):
    """Greets in French."""

    def hello(self):
        return "Bonjour"


print(French().greet("Zoe"))`,
      task: py`1. Create an abstract class \`Vehicle(ABC)\` with:
   - \`__init__(self, name)\`
   - an abstract method \`move()\`
   - a **concrete** method \`journey(distance)\` that returns e.g. \`"Storm gallops 5 miles"\` built from \`self.name\`, \`self.move()\` and the distance.
2. Create \`Horse(Vehicle)\` whose \`move()\` returns \`"gallops"\` and \`Boat(Vehicle)\` whose \`move()\` returns \`"sails"\`.`,
      starter: py`from abc import ABC, abstractmethod


class Vehicle(ABC):
    """Anything that carries travellers."""

    def __init__(self, name):
        self.name = name
`,
      solution: py`from abc import ABC, abstractmethod


class Vehicle(ABC):
    """Anything that carries travellers."""

    def __init__(self, name):
        self.name = name

    @abstractmethod
    def move(self):
        pass

    def journey(self, distance):
        return f"{self.name} {self.move()} {distance} miles"


class Horse(Vehicle):
    """A fast horse."""

    def move(self):
        return "gallops"


class Boat(Vehicle):
    """A river boat."""

    def move(self):
        return "sails"


print(Horse("Storm").journey(5))`,
      tests: py`@test("Vehicle is abstract with an abstract move()")
def t1(k):
    V = k.cls("Vehicle")
    k.ok("move" in getattr(V, "__abstractmethods__", ()), "move should be an @abstractmethod.")
    k.raises(TypeError, V, "x")

@test("journey() is written once, in Vehicle")
def t2(k):
    k.ok("journey" in k.cls("Vehicle").__dict__, "Put journey in Vehicle so every vehicle shares it.")
    for n in ("Horse", "Boat"):
        k.ok("journey" not in k.cls(n).__dict__, f"{n} should inherit journey, not redefine it.")

@test("Horses gallop and boats sail")
def t3(k):
    k.eq(k.call(k.make(k.cls("Horse"), "Storm").journey, 5), "Storm gallops 5 miles", "Horse('Storm').journey(5)")
    k.eq(k.call(k.make(k.cls("Boat"), "Wave").journey, 12), "Wave sails 12 miles", "Boat('Wave').journey(12)")

@test("A new vehicle only has to write move()", hidden=True)
def t4(k):
    class Dragon(k.cls("Vehicle")):
        def move(self):
            return "flies"
    k.eq(Dragon("Ash").journey(100), "Ash flies 100 miles", "a new subclass's journey")`,
      hints: [
        "Add `@abstractmethod` above `def move(self): pass` in Vehicle.",
        "`journey` calls the abstract method: `return f\"{self.name} {self.move()} {distance} miles\"`.",
        "Horse and Boat only define `move`, each returning its own word.",
      ],
      quiz: {
        q: "Can a concrete method in an abstract class call an abstract method?",
        options: ["Yes: by the time it runs, the subclass has implemented it", "No, that's an error", "Only if it's static", "Only inside __init__"],
        answer: 0,
        why: "Objects can only be built from subclasses that implement every abstract method, so the call always works.",
      },
      codex: [
        { term: "template method", def: "A concrete method in a parent that calls abstract methods filled in by children. Shared steps written once." },
      ],
    },
    {
      id: "w5q3",
      title: "Alternative Constructors",
      xp: 170,
      story: py`"The tower's potion orders arrive as scrolls of text, like \`"Healing:50"\`. Wouldn't it be nice if the Potion class could build itself **straight from a string**?"`,
      lesson: py`A **class method** gets the **class** as its first argument (called \`cls\`) instead of an object. It's marked with \`@classmethod\`.

The classic use is an **alternative constructor**: another way to build objects.

\`\`\`
class Date:
    def __init__(self, day, month, year):
        self.day, self.month, self.year = day, month, year

    @classmethod
    def from_string(cls, text):          # "25/12/2026"
        d, m, y = text.split("/")
        return cls(int(d), int(m), int(y))

xmas = Date.from_string("25/12/2026")
\`\`\`

> Use \`cls(...)\` rather than \`Date(...)\`: then subclasses get objects of *their own* type.`,
      uml: { classes: [{ name: "Potion", x: 0, y: 0, attrs: ["+ name: str", "+ power: int"], methods: ["+ __init__(name, power)", "+ from_string(text): Potion {class}"], w: 260 }] },
      example: py`class Colour:
    """An RGB colour."""

    def __init__(self, r, g, b):
        self.r, self.g, self.b = r, g, b

    @classmethod
    def grey(cls, level):
        return cls(level, level, level)


c = Colour.grey(128)
print(c.r, c.g, c.b)`,
      task: py`Give \`Potion\` a **class method** \`from_string(text)\` that takes text like \`"Healing:50"\` and returns a new Potion with name \`"Healing"\` and power \`50\` (a whole number). Use \`cls(...)\` to build it.`,
      starter: py`class Potion:
    """A potion with a name and power."""

    def __init__(self, name, power):
        self.name = name
        self.power = power
`,
      solution: py`class Potion:
    """A potion with a name and power."""

    def __init__(self, name, power):
        self.name = name
        self.power = power

    @classmethod
    def from_string(cls, text):
        name, power = text.split(":")
        return cls(name, int(power))


p = Potion.from_string("Healing:50")
print(p.name, p.power)`,
      tests: py`@test("from_string is a class method")
def t1(k):
    k.ok(isinstance(k.cls("Potion").__dict__.get("from_string"), classmethod), "Put @classmethod above from_string.")

@test("from_string builds the right potion")
def t2(k):
    P = k.cls("Potion")
    p = k.call(P.from_string, "Healing:50")
    k.ok(isinstance(p, P), "from_string should return a Potion.")
    k.eq((p.name, p.power), ("Healing", 50), "(name, power)")

@test("power is a whole number, not text")
def t3(k):
    p = k.cls("Potion").from_string("Speed:7")
    k.ok(type(p.power) is int, "Convert the power with int(...).")

@test("Subclasses get their own type back (uses cls)", hidden=True)
def t4(k):
    class Elixir(k.cls("Potion")):
        pass
    k.ok(type(Elixir.from_string("Gold:3")) is Elixir, "Build the object with cls(...), not Potion(...).")`,
      hints: [
        "Write `@classmethod` above `def from_string(cls, text):`.",
        "Split the text on the colon: `name, power = text.split(\":\")`.",
        "Build and return the object: `return cls(name, int(power))`.",
      ],
      quiz: {
        q: "What does `cls` refer to inside a `@classmethod`?",
        options: ["The class itself", "The object the method was called on", "The parent class always", "A copy of self"],
        answer: 0,
        why: "A class method receives the class, so `cls(...)` builds a new object of that class.",
      },
      codex: [
        { term: "@classmethod", def: "A method that receives the class (`cls`) instead of an object. Often used as an alternative constructor: `Potion.from_string(\"Healing:50\")`." },
      ],
    },
    {
      id: "w5q4",
      title: "Helper Spells",
      xp: 160,
      story: py`"Some spells don't need any particular potion or wizard: converting gold to silver is the same for everyone. Those helpers belong *with* the class, but don't need \`self\`."`,
      lesson: py`A **static method** is a plain function that lives inside a class because it belongs there logically. It gets **neither** \`self\` nor \`cls\`.

\`\`\`
class Temperature:
    @staticmethod
    def c_to_f(celsius):
        return celsius * 9 / 5 + 32

print(Temperature.c_to_f(100))   # 212.0, no object needed
\`\`\`

Quick guide:
- **instance method** (\`self\`): needs one object's data.
- **class method** (\`cls\`): needs the class, e.g. to build objects.
- **static method** (nothing): a helper that needs neither.`,
      uml: { classes: [{ name: "Treasury", x: 0, y: 0, attrs: ["+ SILVER_PER_GOLD: int = 10 {class}"], methods: ["+ gold_to_silver(gold): int {static}", "+ silver_to_gold(silver): int {static}", "+ is_valid_amount(x): bool {static}"], w: 290 }] },
      example: py`class MathHelp:
    """Small maths helpers."""

    @staticmethod
    def is_even(n):
        return n % 2 == 0


print(MathHelp.is_even(4), MathHelp.is_even(7))`,
      task: py`Create a class \`Treasury\` with a class attribute \`SILVER_PER_GOLD = 10\` and three **static methods**:
- \`gold_to_silver(gold)\` returns the number of silver coins (gold × 10).
- \`silver_to_gold(silver)\` returns the number of **whole** gold coins (use \`//\`).
- \`is_valid_amount(x)\` returns \`True\` if \`x\` is an \`int\` and is 0 or more.`,
      starter: py`class Treasury:
    """Helpers for the royal treasury."""
`,
      solution: py`class Treasury:
    """Helpers for the royal treasury."""
    SILVER_PER_GOLD = 10

    @staticmethod
    def gold_to_silver(gold):
        return gold * Treasury.SILVER_PER_GOLD

    @staticmethod
    def silver_to_gold(silver):
        return silver // Treasury.SILVER_PER_GOLD

    @staticmethod
    def is_valid_amount(x):
        return isinstance(x, int) and x >= 0


print(Treasury.gold_to_silver(3), Treasury.silver_to_gold(47))`,
      tests: py`@test("All three helpers are static methods")
def t1(k):
    T = k.cls("Treasury")
    for n in ("gold_to_silver", "silver_to_gold", "is_valid_amount"):
        k.ok(isinstance(T.__dict__.get(n), staticmethod), f"Put @staticmethod above {n}.")

@test("Converting gold and silver")
def t2(k):
    T = k.cls("Treasury")
    k.eq(T.__dict__.get("SILVER_PER_GOLD"), 10, "Treasury.SILVER_PER_GOLD")
    k.eq(k.call(T.gold_to_silver, 3), 30, "gold_to_silver(3)")
    k.eq(k.call(T.silver_to_gold, 47), 4, "silver_to_gold(47)")

@test("Validating amounts")
def t3(k):
    T = k.cls("Treasury")
    for value, expected in ((5, True), (0, True), (-1, False), ("5", False), (2.5, False)):
        k.eq(k.call(T.is_valid_amount, value), expected, f"is_valid_amount({value!r})")

@test("They work without creating a Treasury object", hidden=True)
def t4(k):
    T = k.cls("Treasury")
    k.eq(T.gold_to_silver(1), 10, "Treasury.gold_to_silver(1)")`,
      hints: [
        "Put `SILVER_PER_GOLD = 10` in the class body, then `@staticmethod` above each helper.",
        "Static methods have no `self`: `def gold_to_silver(gold):`. Use `Treasury.SILVER_PER_GOLD` inside.",
        "`is_valid_amount` returns `isinstance(x, int) and x >= 0`.",
      ],
      quiz: {
        q: "Which kind of method gets neither `self` nor `cls`?",
        options: ["A static method", "A class method", "An instance method", "`__init__`"],
        answer: 0,
        why: "`@staticmethod` makes a plain function that lives in the class's namespace.",
      },
      codex: [
        { term: "@staticmethod", def: "A helper function inside a class that gets neither `self` nor `cls`. Call it as `Class.helper(...)`." },
      ],
    },
    {
      id: "w5q5",
      title: "The Enchanted Brewer",
      xp: 170,
      story: py`"The tower's coffee machine has a hundred moving parts, but apprentices only need one button: *make me a drink*. Hide the machinery behind a simple **interface**."`,
      lesson: py`Abstraction also means **hiding complexity**. A class offers a few simple public methods (its *interface*) and keeps the messy steps in **internal** helper methods, named with a single underscore.

\`\`\`
class Car:
    def start(self):               # public: what drivers use
        self._check_fuel()
        self._ignite()
        return "Engine running"

    def _check_fuel(self): ...     # internal details
    def _ignite(self): ...
\`\`\`

The driver never needs to know about ignition. If the internals change, code using \`start()\` keeps working.`,
      uml: { classes: [{ name: "CoffeeMachine", x: 0, y: 0, attrs: ["- _recipes: dict", "- _cups: int"], methods: ["+ make(drink): str", "«property» cups_made: int", "- _heat_water()", "- _grind_beans()", "- _pour(drink): str"], w: 230 }] },
      example: py`class Oven:
    """An oven with one simple button."""

    def bake(self, food):
        self._preheat()
        return f"{food} is baked!"

    def _preheat(self):
        self._temp = 180


print(Oven().bake("Bread"))`,
      task: py`Create a class \`CoffeeMachine\`:
- It knows the drinks \`"espresso"\`, \`"latte"\` and \`"mocha"\`.
- **Public** method \`make(drink)\`: for a known drink it calls the internal helpers \`_heat_water()\`, \`_grind_beans()\` and \`_pour(drink)\`, adds 1 to a cup counter, and returns \`"Your latte is ready!"\`. For an unknown drink it returns \`"Sorry, no tea today."\` (with the drink's name) and counts nothing.
- A read-only property \`cups_made\`.
- The helpers must start with an underscore.`,
      starter: py`class CoffeeMachine:
    """A coffee machine with one simple button."""

    def __init__(self):
        self._cups = 0
`,
      solution: py`class CoffeeMachine:
    """A coffee machine with one simple button."""
    DRINKS = ("espresso", "latte", "mocha")

    def __init__(self):
        self._cups = 0
        self._water_hot = False

    @property
    def cups_made(self):
        return self._cups

    def make(self, drink):
        if drink not in CoffeeMachine.DRINKS:
            return f"Sorry, no {drink} today."
        self._heat_water()
        self._grind_beans()
        result = self._pour(drink)
        self._cups += 1
        return result

    def _heat_water(self):
        self._water_hot = True

    def _grind_beans(self):
        return "ground"

    def _pour(self, drink):
        return f"Your {drink} is ready!"


machine = CoffeeMachine()
print(machine.make("latte"))
print(machine.make("tea"))`,
      tests: py`@test("make() brews known drinks")
def t1(k):
    m = k.make(k.cls("CoffeeMachine"))
    k.eq(k.call(m.make, "latte"), "Your latte is ready!", "make('latte')")
    k.eq(k.call(m.make, "espresso"), "Your espresso is ready!", "make('espresso')")

@test("Unknown drinks are refused politely")
def t2(k):
    m = k.make(k.cls("CoffeeMachine"))
    k.eq(k.call(m.make, "tea"), "Sorry, no tea today.", "make('tea')")

@test("cups_made counts only drinks that were made, and is read-only")
def t3(k):
    C = k.cls("CoffeeMachine")
    p = C.__dict__.get("cups_made")
    k.ok(isinstance(p, property) and p.fset is None, "cups_made should be a read-only @property.")
    m = k.make(C)
    m.make("mocha"); m.make("tea"); m.make("latte")
    k.eq(m.cups_made, 2, "cups_made")

@test("The machinery is hidden in _helpers that make() uses")
def t4(k):
    C = k.cls("CoffeeMachine")
    for n in ("_heat_water", "_grind_beans", "_pour"):
        k.has_method(C, n)
    calls = []
    m = k.make(C)
    for n in ("_heat_water", "_grind_beans"):
        orig = getattr(m, n)
        setattr(m, n, (lambda o, n: lambda *a: (calls.append(n), o(*a))[1])(orig, n))
    m.make("latte")
    k.eq(sorted(calls), ["_grind_beans", "_heat_water"], "the helpers make() called")

@test("Only make and cups_made are public", hidden=True)
def t5(k):
    C = k.cls("CoffeeMachine")
    public = sorted(n for n, v in C.__dict__.items()
                    if not n.startswith("_") and (callable(v) or isinstance(v, (property, staticmethod, classmethod))))
    k.eq(public, ["cups_made", "make"], "the public methods and properties")`,
      hints: [
        "Keep a list or tuple of known drinks. In `make`, check `if drink not in ...:` first and return the sorry message.",
        "For a known drink call `self._heat_water()`, `self._grind_beans()` and `self._pour(drink)`, then add 1 to `self._cups`.",
        "`_pour` returns `f\"Your {drink} is ready!\"`; `cups_made` is a `@property` returning `self._cups`.",
      ],
      quiz: {
        q: "Why hide a class's internal steps behind a simple public method?",
        options: ["Users only need the simple interface, and internals can change without breaking their code", "Hidden methods run faster", "Python requires helper methods to be private", "So the class can't be tested"],
        answer: 0,
        why: "That's abstraction: a small, stable interface on top, with the complicated details hidden and free to change.",
      },
      codex: [
        { term: "abstraction", def: "Showing only what's essential and hiding the details, e.g. one public `make()` method over many internal steps." },
        { term: "interface", def: "The public methods and properties a class offers to the outside world." },
      ],
    },
  ],
  boss: {
    id: "w5boss",
    name: "The Sphinx of Interfaces",
    title: "The Sphinx guards the tower's peak",
    emoji: "🦁",
    xp: 380,
    story: py`The Sphinx asks one riddle: *"How do you send a message without knowing how it travels?"* Answer by building a notification system, with an abstract **Notifier**, real notifiers that send in their own way, and a **factory** that picks the right one.`,
    starter: py`from abc import ABC, abstractmethod

# Stage 1: Notifier


# Stage 2: EmailNotifier and SMSNotifier


# Stage 3: NotifierFactory
`,
    stages: [
      {
        title: "The abstract messenger",
        task: py`Create an abstract class \`Notifier(ABC)\`:
- \`__init__(self, target)\` stores \`target\` and a private-ish counter \`_sent = 0\`.
- an **abstract** method \`send(message)\`.
- a concrete method \`notify(message)\` that adds 1 to \`_sent\` and returns \`self.send(message)\`.
- a read-only property \`sent_count\`.`,
        hints: [
          "`@abstractmethod` on `send`, with `pass` as the body.",
          "`notify` does `self._sent += 1` then `return self.send(message)`.",
        ],
        tests: py`@test("Stage 1: Notifier is abstract")
def n1a(k):
    N = k.cls("Notifier")
    k.ok("send" in getattr(N, "__abstractmethods__", ()), "send should be an @abstractmethod.")
    k.raises(TypeError, N, "x")

@test("Stage 1: notify() counts and delegates to send()")
def n1b(k):
    class Echo(k.cls("Notifier")):
        def send(self, message):
            return "echo " + message
    e = Echo("me")
    k.eq(k.call(e.notify, "hi"), "echo hi", "notify('hi')")
    e.notify("again")
    k.eq(e.sent_count, 2, "sent_count")
    k.eq(e.target, "me", "target")`,
      },
      {
        title: "Two ways to send",
        task: py`Create two notifiers:
- \`EmailNotifier(Notifier)\`: \`send(message)\` returns \`"Email to ada@castle.py: Hello"\`.
- \`SMSNotifier(Notifier)\`: \`send(message)\` returns \`"SMS to 07700: Hello"\`, but SMS messages are short: only the **first 20 characters** of the message are sent.`,
        hints: [
          "Each just implements `send`, using `self.target` and the message.",
          "Slice the SMS text: `message[:20]`.",
        ],
        tests: py`@test("Stage 2: email and SMS send differently")
def n2a(k):
    e = k.make(k.cls("EmailNotifier"), "ada@castle.py")
    s = k.make(k.cls("SMSNotifier"), "07700")
    k.eq(k.call(e.notify, "Hello"), "Email to ada@castle.py: Hello", "email notify")
    k.eq(k.call(s.notify, "Hello"), "SMS to 07700: Hello", "SMS notify")

@test("Stage 2: SMS messages are cut to 20 characters")
def n2b(k):
    s = k.make(k.cls("SMSNotifier"), "07700")
    k.eq(k.call(s.send, "The dragon is coming to the castle!"), "SMS to 07700: The dragon is coming", "a long SMS")`,
      },
      {
        title: "Answer the riddle",
        task: py`Create a class \`NotifierFactory\` with a **static method** \`create(kind, target)\`:
- \`"email"\` returns an \`EmailNotifier(target)\`; \`"sms"\` returns an \`SMSNotifier(target)\`.
- Any other kind raises \`ValueError\`.

And a **class method** \`broadcast(cls, notifiers, message)\` that calls \`notify(message)\` on every notifier and returns the list of results.`,
        hints: [
          "Use a dictionary: `kinds = {\"email\": EmailNotifier, \"sms\": SMSNotifier}` and look up `kind`.",
          "If `kind not in kinds`, `raise ValueError(...)`. `broadcast` is `return [n.notify(message) for n in notifiers]`.",
        ],
        tests: py`@test("Stage 3: the factory builds the right notifier")
def n3a(k):
    F = k.cls("NotifierFactory")
    k.ok(isinstance(F.__dict__.get("create"), staticmethod), "create should be a @staticmethod.")
    k.ok(type(k.call(F.create, "email", "a@b.c")) is k.cls("EmailNotifier"), "create('email', ...) should give an EmailNotifier.")
    k.ok(type(k.call(F.create, "sms", "123")) is k.cls("SMSNotifier"), "create('sms', ...) should give an SMSNotifier.")
    k.raises(ValueError, F.create, "pigeon", "x")

@test("Stage 3: broadcast sends to everyone")
def n3b(k):
    F = k.cls("NotifierFactory")
    k.ok(isinstance(F.__dict__.get("broadcast"), classmethod), "broadcast should be a @classmethod.")
    ns = [F.create("email", "a@b.c"), F.create("sms", "1")]
    k.eq(k.call(F.broadcast, ns, "Hi"), ["Email to a@b.c: Hi", "SMS to 1: Hi"], "broadcast(...)")`,
      },
    ],
    solutions: [],
    outro: py`The Sphinx bows its great head: "You send messages without caring how they travel. That is **abstraction**." From the tower's peak you can see a realm of glowing threads, where objects are bound to one another...`,
  },
};

const IMPORT = "from abc import ABC, abstractmethod\n\n\n";
const NOTIFIER = py`class Notifier(ABC):
    """Something that can send a message to a target."""

    def __init__(self, target):
        self.target = target
        self._sent = 0

    @property
    def sent_count(self):
        return self._sent

    @abstractmethod
    def send(self, message):
        pass

    def notify(self, message):
        self._sent += 1
        return self.send(message)`;
const KINDS = py`class EmailNotifier(Notifier):
    """Sends messages by email."""

    def send(self, message):
        return f"Email to {self.target}: {message}"


class SMSNotifier(Notifier):
    """Sends short text messages."""

    def send(self, message):
        return f"SMS to {self.target}: {message[:20]}"`;
const FACTORY = py`class NotifierFactory:
    """Builds the right notifier for a kind of message."""

    @staticmethod
    def create(kind, target):
        kinds = {"email": EmailNotifier, "sms": SMSNotifier}
        if kind not in kinds:
            raise ValueError(f"Unknown notifier: {kind}")
        return kinds[kind](target)

    @classmethod
    def broadcast(cls, notifiers, message):
        return [n.notify(message) for n in notifiers]`;
world.boss.solutions = [
  `${IMPORT}${NOTIFIER}\n`,
  `${IMPORT}${NOTIFIER}\n\n\n${KINDS}\n`,
  `${IMPORT}${NOTIFIER}\n\n\n${KINDS}\n\n\n${FACTORY}\n`,
];

export default world;
