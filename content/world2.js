// World 2: Fortress of Encapsulation (private data, getters/setters, @property, class attributes)
const py = String.raw;

const world = {
  id: "w2",
  name: "Fortress of Encapsulation",
  topic: "Encapsulation",
  emoji: "🏯",
  color: "#ee4266",
  npc: { emoji: "💂", name: "Captain Vex" },
  intro: py`The Fortress of **Encapsulon** guards the kingdom's treasures. Its rule is simple: *nobody touches an object's data directly*. Learn to hide data inside objects and let it in or out only through safe doors: methods and properties.`,
  quests: [
    {
      id: "w2q1",
      title: "The Guarded Vault",
      xp: 120,
      story: py`"Thieves keep changing the vault's gold with \`vault.gold = 999999\`! Hide the gold **inside** the object so it can only change through proper methods."`,
      lesson: py`**Encapsulation** means keeping an object's data safe inside it, and only changing it through its methods.

In Python, an attribute whose name starts with **two underscores** is *private*:

\`\`\`
class Wallet:
    def __init__(self):
        self.__money = 0

    def add(self, amount):
        if amount > 0:
            self.__money += amount
            return True
        return False

    def get_money(self):
        return self.__money
\`\`\`

From outside the class, \`wallet.__money\` gives an \`AttributeError\`: the data is hidden. The methods decide what changes are allowed.

> Python actually renames \`__money\` to \`_Wallet__money\` ("name mangling"). It's a strong "keep out" sign rather than a locked door.`,
      uml: { classes: [{ name: "Vault", x: 0, y: 0, attrs: ["- __gold: int = 0"], methods: ["+ deposit(amount): bool", "+ get_gold(): int"] }] },
      example: py`class Diary:
    """A diary whose pages are private."""

    def __init__(self):
        self.__pages = []

    def write(self, text):
        self.__pages.append(text)

    def page_count(self):
        return len(self.__pages)


d = Diary()
d.write("Dear diary...")
print(d.page_count())
try:
    print(d.__pages)
except AttributeError as e:
    print("Can't peek:", e)`,
      task: py`Create a class \`Vault\`:
- \`__init__\` sets a **private** attribute \`__gold\` to 0.
- \`deposit(amount)\` adds the amount and returns \`True\` **only if amount is more than 0**; otherwise it changes nothing and returns \`False\`.
- \`get_gold()\` returns the current gold.`,
      starter: py`class Vault:
    """A vault that keeps its gold private."""

    def __init__(self):
        self.gold = 0
`,
      solution: py`class Vault:
    """A vault that keeps its gold private."""

    def __init__(self):
        self.__gold = 0

    def deposit(self, amount):
        if amount > 0:
            self.__gold += amount
            return True
        return False

    def get_gold(self):
        return self.__gold


vault = Vault()
vault.deposit(50)
print(vault.get_gold())`,
      tests: py`@test("The gold is stored in a private __gold attribute")
def t1(k):
    v = k.make(k.cls("Vault"))
    k.eq(k.private_attr(v, "__gold"), 0, "the starting gold")
    k.ok(not hasattr(v, "gold"), "Don't keep a public gold attribute: the gold must be private.")

@test("deposit() adds gold and returns True")
def t2(k):
    v = k.make(k.cls("Vault"))
    k.eq(k.call(v.deposit, 30), True, "deposit(30)")
    k.call(v.deposit, 12)
    k.eq(k.call(v.get_gold), 42, "get_gold() after depositing 30 and 12")

@test("deposit() refuses 0 or negative amounts")
def t3(k):
    v = k.make(k.cls("Vault"))
    v.deposit(10)
    k.eq(k.call(v.deposit, -5), False, "deposit(-5)")
    k.eq(k.call(v.deposit, 0), False, "deposit(0)")
    k.eq(v.get_gold(), 10, "gold after refused deposits")

@test("The gold can't be read directly from outside", hidden=True)
def t4(k):
    v = k.make(k.cls("Vault"))
    k.ok(not hasattr(v, "__gold"), "vault.__gold should not work from outside the class.")`,
      hints: [
        "Rename the attribute with two underscores: `self.__gold = 0`.",
        "In `deposit`, use `if amount > 0:` to add and `return True`; otherwise `return False`.",
        "`get_gold` just returns `self.__gold`. Inside the class you can use the private name freely.",
      ],
      quiz: {
        q: "Why make an attribute private with `__`?",
        options: ["So outside code can only change it through the class's methods", "To make the program run faster", "So it can't be changed even by the class itself", "Because Python requires it for numbers"],
        answer: 0,
        why: "Private data can only be changed by the class's own methods, which can check that each change is valid.",
      },
      codex: [
        { term: "encapsulation", def: "Bundling data with the methods that use it, and hiding the data so it's only changed in safe ways." },
        { term: "private attribute (__name)", def: "An attribute starting with two underscores. Python hides it from outside code (name mangling to `_Class__name`)." },
      ],
    },
    {
      id: "w2q2",
      title: "Getters and Setters",
      xp: 120,
      story: py`"Each guard has a rank from 1 to 5. Someone set a guard's rank to 9000! We need a **setter** that checks the value before saving it."`,
      lesson: py`A **getter** returns a private value. A **setter** changes it, but only after **validating** the new value.

\`\`\`
class Thermostat:
    def __init__(self):
        self.__temp = 20

    def get_temp(self):
        return self.__temp

    def set_temp(self, value):
        if 10 <= value <= 30:
            self.__temp = value
            return True
        return False
\`\`\`

The setter protects the object from ever holding nonsense like \`-500\`.

> \`10 <= value <= 30\` is Python's neat way to say "between 10 and 30, inclusive".`,
      uml: { classes: [{ name: "Guard", x: 0, y: 0, attrs: ["- __name: str", "- __rank: int"], methods: ["+ get_name(): str", "+ get_rank(): int", "+ set_rank(value): bool"] }] },
      example: py`class Volume:
    """A volume knob from 0 to 10."""

    def __init__(self):
        self.__level = 5

    def get_level(self):
        return self.__level

    def set_level(self, value):
        if 0 <= value <= 10:
            self.__level = value


v = Volume()
v.set_level(11)
print(v.get_level())  # still 5`,
      task: py`Create a class \`Guard\`:
- \`__init__(self, name, rank=1)\` stores private \`__name\` and \`__rank\`.
- \`get_name()\` and \`get_rank()\` return them.
- \`set_rank(value)\` only accepts whole numbers from **1 to 5**. It returns \`True\` if it changed the rank, otherwise \`False\` (and the rank stays the same).`,
      starter: py`class Guard:
    """A fortress guard with a rank from 1 to 5."""

    def __init__(self, name, rank=1):
        pass
`,
      solution: py`class Guard:
    """A fortress guard with a rank from 1 to 5."""

    def __init__(self, name, rank=1):
        self.__name = name
        self.__rank = rank

    def get_name(self):
        return self.__name

    def get_rank(self):
        return self.__rank

    def set_rank(self, value):
        if isinstance(value, int) and 1 <= value <= 5:
            self.__rank = value
            return True
        return False


g = Guard("Rolf")
g.set_rank(3)
print(g.get_name(), g.get_rank())`,
      tests: py`@test("Guard keeps name and rank private")
def t1(k):
    g = k.make(k.cls("Guard"), "Rolf", 2)
    k.eq(k.private_attr(g, "__name"), "Rolf", "the private name")
    k.eq(k.private_attr(g, "__rank"), 2, "the private rank")

@test("Getters return the values, rank defaults to 1")
def t2(k):
    g = k.make(k.cls("Guard"), "Rolf")
    k.eq(k.call(g.get_name), "Rolf", "get_name()")
    k.eq(k.call(g.get_rank), 1, "get_rank() for a new guard")

@test("set_rank() accepts 1 to 5")
def t3(k):
    g = k.make(k.cls("Guard"), "Rolf")
    k.eq(k.call(g.set_rank, 5), True, "set_rank(5)")
    k.eq(g.get_rank(), 5, "the rank after set_rank(5)")

@test("set_rank() refuses values outside 1 to 5")
def t4(k):
    g = k.make(k.cls("Guard"), "Rolf", 3)
    for bad in (0, 6, -1, 9000):
        k.eq(k.call(g.set_rank, bad), False, f"set_rank({bad})")
    k.eq(g.get_rank(), 3, "the rank after refused changes")

@test("set_rank() refuses things that aren't whole numbers", hidden=True)
def t5(k):
    g = k.make(k.cls("Guard"), "Rolf", 3)
    k.eq(k.call(g.set_rank, "4"), False, "set_rank('4')")
    k.eq(k.call(g.set_rank, 2.5), False, "set_rank(2.5)")
    k.eq(g.get_rank(), 3, "the rank")`,
      hints: [
        "Store both values privately: `self.__name = name`, `self.__rank = rank`.",
        "Getters are one line each, like `return self.__rank`.",
        "In the setter, check `isinstance(value, int) and 1 <= value <= 5` before changing anything.",
      ],
      quiz: {
        q: "What is the main job of a setter method?",
        options: ["Check a new value is valid before storing it", "Print the attribute", "Delete the attribute", "Make the attribute public"],
        answer: 0,
        why: "A setter is the gatekeeper: it validates new values so the object never holds bad data.",
      },
      codex: [
        { term: "getter", def: "A method that returns a private value, e.g. `get_rank()`." },
        { term: "setter", def: "A method that validates a new value and only then stores it, e.g. `set_rank(value)`." },
        { term: "validation", def: "Checking that data makes sense (right type, right range) before using or storing it." },
      ],
    },
    {
      id: "w2q3",
      title: "The @property Charm",
      xp: 130,
      story: py`"Calling \`get_\` and \`set_\` all day is tiring. The fortress alchemists use the \`@property\` charm: code looks like a plain attribute, but a method guards it behind the scenes."`,
      lesson: py`\`@property\` turns a method into something that **looks like an attribute**. A matching \`@name.setter\` runs whenever someone assigns to it.

\`\`\`
class Shield:
    def __init__(self, durability):
        self.durability = durability   # this calls the setter!

    @property
    def durability(self):
        return self._durability

    @durability.setter
    def durability(self, value):
        self._durability = max(0, min(100, value))
\`\`\`

Now \`shield.durability = 150\` quietly becomes 100, and \`shield.durability\` reads the value.

> Store the real value under a **different name** (here \`_durability\`, one underscore = "internal"). If the setter did \`self.durability = value\`, it would call itself forever!`,
      uml: { classes: [{ name: "Potion", x: 0, y: 0, attrs: ["+ name: str", "- _strength: int", "«property» strength: int"], methods: ["+ __init__(name, strength)"] }] },
      example: py`class Lamp:
    """A lamp with a brightness from 0 to 10."""

    def __init__(self):
        self._brightness = 0

    @property
    def brightness(self):
        return self._brightness

    @brightness.setter
    def brightness(self, value):
        self._brightness = max(0, min(10, value))


lamp = Lamp()
lamp.brightness = 25
print(lamp.brightness)  # 10`,
      task: py`Create a class \`Potion\`:
- \`__init__(self, name, strength)\` stores \`name\` and sets \`strength\` (through the property).
- A \`strength\` **property** with a getter and a **setter** that keeps the value between **0 and 100**: anything above 100 becomes 100, anything below 0 becomes 0.
- Store the real value in \`self._strength\`.`,
      starter: py`class Potion:
    """A potion whose strength is always between 0 and 100."""

    def __init__(self, name, strength):
        self.name = name
        self.strength = strength
`,
      solution: py`class Potion:
    """A potion whose strength is always between 0 and 100."""

    def __init__(self, name, strength):
        self.name = name
        self.strength = strength

    @property
    def strength(self):
        return self._strength

    @strength.setter
    def strength(self, value):
        self._strength = max(0, min(100, value))


p = Potion("Healing", 150)
print(p.name, p.strength)`,
      tests: py`@test("strength is a property on Potion")
def t1(k):
    P = k.cls("Potion")
    k.ok(isinstance(P.__dict__.get("strength"), property), "Use @property to create strength.")

@test("Normal strengths are kept")
def t2(k):
    p = k.make(k.cls("Potion"), "Healing", 40)
    k.eq(p.strength, 40, "strength")
    k.eq(getattr(p, "name", None), "Healing", "name")

@test("Strength is clamped in __init__ too")
def t3(k):
    P = k.cls("Potion")
    k.eq(k.make(P, "A", 150).strength, 100, "strength for Potion('A', 150)")
    k.eq(k.make(P, "B", -20).strength, 0, "strength for Potion('B', -20)")

@test("Assigning to strength goes through the setter")
def t4(k):
    p = k.make(k.cls("Potion"), "Healing", 50)
    p.strength = 999
    k.eq(p.strength, 100, "strength after p.strength = 999")
    p.strength = -3
    k.eq(p.strength, 0, "strength after p.strength = -3")

@test("The real value lives in _strength", hidden=True)
def t5(k):
    p = k.make(k.cls("Potion"), "Healing", 70)
    k.eq(vars(p).get("_strength"), 70, "p._strength")`,
      hints: [
        "Put `@property` on a method called `strength` that returns `self._strength`.",
        "Below it, write `@strength.setter` on another method also called `strength(self, value)`.",
        "In the setter: `self._strength = max(0, min(100, value))`. Leave `__init__` as it is: `self.strength = strength` already uses the setter.",
      ],
      quiz: {
        q: "Why does a property's setter store the value in `self._strength` rather than `self.strength`?",
        options: ["`self.strength = ...` would call the setter again, forever", "Single underscores are faster", "Properties can only read private variables", "Python forbids attributes with the same name as a method"],
        answer: 0,
        why: "Assigning to `self.strength` inside its own setter calls the setter again: infinite recursion (a RecursionError).",
      },
      codex: [
        { term: "@property", def: "Makes a method readable like an attribute (`p.strength`). Pair with `@strength.setter` to control assignment." },
        { term: "_single_underscore", def: "A naming convention meaning \"internal: please don't touch from outside\". Often used to store a property's real value." },
      ],
    },
    {
      id: "w2q4",
      title: "The Gate of Secrets",
      xp: 130,
      story: py`"The great gate opens with a secret code. Anyone may *try* the code, but nobody may *change* it, and after three wrong guesses the gate locks for good."`,
      lesson: py`A property **without a setter** is **read-only**: you can read it, but assigning to it raises an \`AttributeError\`.

\`\`\`
class Badge:
    def __init__(self, number):
        self.__number = number

    @property
    def number(self):
        return self.__number

b = Badge(7)
print(b.number)   # 7
b.number = 8      # AttributeError!
\`\`\`

Read-only properties are also great for values that are **calculated** from other data:

\`\`\`
    @property
    def is_vip(self):
        return self.__number < 10
\`\`\``,
      uml: { classes: [{ name: "Gate", x: 0, y: 0, attrs: ["- __code: str", "- __wrong: int = 0", "«property» is_locked: bool"], methods: ["+ try_code(attempt): bool"] }] },
      example: py`class Circle:
    """A circle whose area is calculated, not stored."""

    def __init__(self, radius):
        self.__radius = radius

    @property
    def radius(self):
        return self.__radius

    @property
    def area(self):
        return round(3.14159 * self.__radius ** 2, 2)


c = Circle(2)
print(c.radius, c.area)
try:
    c.radius = 5
except AttributeError:
    print("radius is read-only!")`,
      task: py`Create a class \`Gate\`:
- \`__init__(self, code)\` stores the code **privately** and a private count of wrong attempts (0).
- \`try_code(attempt)\` returns \`True\` if the gate is **not locked** and the attempt matches the code. A wrong attempt adds 1 to the wrong count and returns \`False\`.
- A **read-only** property \`is_locked\` that is \`True\` once there have been **3 or more** wrong attempts.

Once locked, even the right code returns \`False\`. There must be no way to read the code from a public attribute.`,
      starter: py`class Gate:
    """A gate that locks after three wrong codes."""

    def __init__(self, code):
        self.code = code
`,
      solution: py`class Gate:
    """A gate that locks after three wrong codes."""

    def __init__(self, code):
        self.__code = code
        self.__wrong = 0

    @property
    def is_locked(self):
        return self.__wrong >= 3

    def try_code(self, attempt):
        if self.is_locked:
            return False
        if attempt == self.__code:
            return True
        self.__wrong += 1
        return False


gate = Gate("open-sesame")
print(gate.try_code("please"), gate.try_code("open-sesame"))`,
      tests: py`@test("The code is private, not public")
def t1(k):
    g = k.make(k.cls("Gate"), "1234")
    k.eq(k.private_attr(g, "__code"), "1234", "the private code")
    k.ok(not hasattr(g, "code"), "Remove the public code attribute: nobody should read it.")

@test("The right code opens the gate")
def t2(k):
    g = k.make(k.cls("Gate"), "1234")
    k.eq(k.call(g.try_code, "1234"), True, "try_code with the right code")
    k.eq(k.call(g.try_code, "0000"), False, "try_code with a wrong code")

@test("is_locked is a read-only property")
def t3(k):
    G = k.cls("Gate")
    prop = G.__dict__.get("is_locked")
    k.ok(isinstance(prop, property), "Make is_locked a @property.")
    k.ok(prop.fset is None, "is_locked shouldn't have a setter.")
    g = k.make(G, "1234")
    k.eq(g.is_locked, False, "is_locked for a new gate")

@test("Three wrong codes lock the gate, even for the right code")
def t4(k):
    g = k.make(k.cls("Gate"), "1234")
    for _ in range(3):
        g.try_code("nope")
    k.eq(g.is_locked, True, "is_locked after 3 wrong codes")
    k.eq(k.call(g.try_code, "1234"), False, "the right code on a locked gate")

@test("Two wrong codes don't lock it yet", hidden=True)
def t5(k):
    g = k.make(k.cls("Gate"), "1234")
    g.try_code("a"); g.try_code("b")
    k.eq(g.is_locked, False, "is_locked after 2 wrong codes")
    k.eq(k.call(g.try_code, "1234"), True, "the right code after 2 mistakes")`,
      hints: [
        "In `__init__`: `self.__code = code` and `self.__wrong = 0`.",
        "The property is just: `@property` then `def is_locked(self): return self.__wrong >= 3`. No setter.",
        "In `try_code`: first `if self.is_locked: return False`. Then compare with `self.__code`; if wrong, add 1 to `self.__wrong`.",
      ],
      quiz: {
        q: "What happens if you assign to a property that has no setter?",
        options: ["Python raises an AttributeError", "The value is silently stored", "The property is deleted", "It creates a new public attribute"],
        answer: 0,
        why: "Without a setter, the property is read-only, so assigning to it raises `AttributeError`.",
      },
      codex: [
        { term: "read-only property", def: "A `@property` with no setter. It can be read but not assigned. Good for secrets and calculated values." },
      ],
    },
    {
      id: "w2q5",
      title: "Banners of the Fortress",
      xp: 130,
      story: py`"Every soldier serves the same kingdom, and the captain wants to know how many soldiers have joined in total. That's data that belongs to the **whole class**, not to one soldier."`,
      lesson: py`A **class attribute** is defined directly in the class body, not in \`__init__\`. It is **shared** by every object of the class.

\`\`\`
class Bee:
    hive = "Golden Hive"   # class attribute: shared
    count = 0              # class attribute: a counter

    def __init__(self, name):
        self.name = name   # instance attribute: one per bee
        Bee.count += 1     # update the shared counter
\`\`\`

- Read it via the class (\`Bee.count\`) or any object (\`b.hive\`).
- **Change** shared data through the class name: \`Bee.count += 1\`. Writing \`self.count += 1\` would create a separate attribute on just that object!`,
      uml: { classes: [{ name: "Soldier", x: 0, y: 0, attrs: ["+ kingdom: str = 'Pythonia' {class}", "+ count: int = 0 {class}", "+ name: str"], methods: ["+ __init__(name)", "+ report(): str"], w: 250 }] },
      example: py`class Ship:
    """A ship in the royal fleet."""
    fleet = "Royal Navy"
    built = 0

    def __init__(self, name):
        self.name = name
        Ship.built += 1


a = Ship("Swift")
b = Ship("Valiant")
print(Ship.built, a.fleet, b.fleet)`,
      task: py`Create a class \`Soldier\`:
- Class attributes \`kingdom = "Pythonia"\` and \`count = 0\`.
- \`__init__(self, name)\` stores \`name\` and adds 1 to \`Soldier.count\`.
- \`report()\` returns e.g. \`"Ava serves Pythonia"\` using the class attribute.`,
      starter: py`class Soldier:
    """A soldier of the fortress."""

    def __init__(self, name):
        self.name = name
`,
      solution: py`class Soldier:
    """A soldier of the fortress."""
    kingdom = "Pythonia"
    count = 0

    def __init__(self, name):
        self.name = name
        Soldier.count += 1

    def report(self):
        return f"{self.name} serves {Soldier.kingdom}"


ava = Soldier("Ava")
print(ava.report(), Soldier.count)`,
      tests: py`@test("Soldier has class attributes kingdom and count")
def t1(k):
    S = k.cls("Soldier")
    k.eq(S.__dict__.get("kingdom"), "Pythonia", "Soldier.kingdom")
    k.ok("count" in S.__dict__, "Soldier needs a class attribute called count.")

@test("Creating soldiers adds to Soldier.count")
def t2(k):
    S = k.cls("Soldier")
    before = S.count
    k.make(S, "A"); k.make(S, "B"); k.make(S, "C")
    k.eq(S.count - before, 3, "how much count grew after 3 new soldiers")

@test("count is shared, not stored on each soldier")
def t3(k):
    S = k.cls("Soldier")
    s = k.make(S, "A")
    k.ok("count" not in vars(s), "Use Soldier.count += 1, not self.count += 1.")

@test("report() uses the kingdom")
def t4(k):
    s = k.make(k.cls("Soldier"), "Ava")
    k.eq(k.call(s.report), "Ava serves Pythonia", "report()")

@test("Changing the class attribute changes every soldier's report", hidden=True)
def t5(k):
    S = k.cls("Soldier")
    s = k.make(S, "Ava")
    old = S.kingdom
    S.kingdom = "Newland"
    try:
        k.eq(s.report(), "Ava serves Newland", "report() after renaming the kingdom")
    finally:
        S.kingdom = old`,
      hints: [
        "Class attributes go in the class body, above `__init__`: `kingdom = \"Pythonia\"` and `count = 0`.",
        "In `__init__`, update the shared counter through the class: `Soldier.count += 1`.",
        "`report` returns `f\"{self.name} serves {Soldier.kingdom}\"`.",
      ],
      quiz: {
        q: "What's the difference between a class attribute and an instance attribute?",
        options: ["A class attribute is shared by all objects; an instance attribute belongs to one object", "There's no difference", "Instance attributes are shared; class attributes belong to one object", "Class attributes can only hold numbers"],
        answer: 0,
        why: "Class attributes live on the class and are shared. Instance attributes (set with `self.x`) belong to each object.",
      },
      codex: [
        { term: "class attribute", def: "A variable in the class body, shared by every object: `count = 0`. Change it through the class: `Soldier.count += 1`." },
        { term: "instance attribute", def: "A variable that belongs to one object, set with `self.name = ...`." },
      ],
    },
  ],
  boss: {
    id: "w2boss",
    name: "The Locksmith Wraith",
    title: "The Locksmith Wraith haunts the treasury",
    emoji: "👻",
    xp: 320,
    story: py`A wraith slips through every lock and drains the royal treasury. To banish it, build a **bank account** that keeps its money truly safe.

You'll improve **one class** over **3 stages**. Keep your code each time and build on it.`,
    starter: py`class BankAccount:
    """A bank account that protects its balance."""

    def __init__(self, owner, balance=0):
        self.owner = owner
        self.balance = balance
`,
    stages: [
      {
        title: "Seal the balance",
        task: py`Change \`BankAccount\` so that:
- the balance is stored **privately** in \`__balance\`;
- \`balance\` is a **read-only property** (no setter);
- \`owner\` stays a normal public attribute.`,
        hints: [
          "In `__init__`: `self.__balance = balance`.",
          "Add `@property` above `def balance(self): return self.__balance`. Don't write a setter.",
        ],
        tests: py`@test("Stage 1: the balance is private")
def b1a(k):
    a = k.make(k.cls("BankAccount"), "Ada", 50)
    k.eq(k.private_attr(a, "__balance"), 50, "the private balance")
    k.eq(getattr(a, "owner", None), "Ada", "owner")

@test("Stage 1: balance is a read-only property")
def b1b(k):
    A = k.cls("BankAccount")
    prop = A.__dict__.get("balance")
    k.ok(isinstance(prop, property) and prop.fset is None, "balance should be a @property with no setter.")
    k.eq(k.make(A, "Bo").balance, 0, "the default balance")`,
      },
      {
        title: "Guard the doors",
        task: py`Add two methods:
- \`deposit(amount)\`: if \`amount > 0\`, add it and return \`True\`; otherwise return \`False\`.
- \`withdraw(amount)\`: if \`amount > 0\` **and** there's enough money, take it out and return \`True\`; otherwise change nothing and return \`False\`.`,
        hints: [
          "Both methods change `self.__balance` and return True or False.",
          "For withdraw: `if 0 < amount <= self.__balance:`.",
        ],
        tests: py`@test("Stage 2: deposit() validates the amount")
def b2a(k):
    a = k.make(k.cls("BankAccount"), "Ada", 10)
    k.eq(k.call(a.deposit, 15), True, "deposit(15)")
    k.eq(k.call(a.deposit, -4), False, "deposit(-4)")
    k.eq(a.balance, 25, "the balance")

@test("Stage 2: withdraw() can't overdraw")
def b2b(k):
    a = k.make(k.cls("BankAccount"), "Ada", 30)
    k.eq(k.call(a.withdraw, 40), False, "withdraw(40) with 30 in the account")
    k.eq(k.call(a.withdraw, 0), False, "withdraw(0)")
    k.eq(k.call(a.withdraw, 30), True, "withdraw(30)")
    k.eq(a.balance, 0, "the balance")`,
      },
      {
        title: "Banish the wraith",
        task: py`Finish the account:
- Add a **class attribute** \`bank_name = "Royal Bank of Pythonia"\`.
- Keep a **private** list \`__history\` of every successful transaction as tuples like \`("deposit", 20)\` or \`("withdraw", 5)\`.
- \`get_history()\` returns a **copy** of the list, so outside code can't change the real history.`,
        hints: [
          "Start with `self.__history = []` in `__init__`, and append a tuple inside the success branch of deposit and withdraw.",
          "Return a copy with `list(self.__history)` or `self.__history.copy()`.",
        ],
        tests: py`@test("Stage 3: the class attribute bank_name")
def b3a(k):
    k.eq(k.cls("BankAccount").__dict__.get("bank_name"), "Royal Bank of Pythonia", "BankAccount.bank_name")

@test("Stage 3: successful transactions are recorded")
def b3b(k):
    a = k.make(k.cls("BankAccount"), "Ada", 0)
    a.deposit(20); a.withdraw(5); a.withdraw(999); a.deposit(-1)
    k.eq(k.call(a.get_history), [("deposit", 20), ("withdraw", 5)], "get_history()")

@test("Stage 3: get_history() returns a copy")
def b3c(k):
    a = k.make(k.cls("BankAccount"), "Ada", 0)
    a.deposit(20)
    h = a.get_history()
    h.append(("hack", 1000000))
    k.eq(a.get_history(), [("deposit", 20)], "the history after changing the returned list")
    k.eq(k.private_attr(a, "__history"), [("deposit", 20)], "the private history")`,
      },
    ],
    solutions: [], // filled in below
    outro: py`The wraith wails and fades: it can't get through a single door. Captain Vex salutes you: "Private data, getters and setters, properties and class attributes. You've mastered **encapsulation**." A misty forest appears on the horizon...`,
  },
};

const S1 = py`class BankAccount:
    """A bank account that protects its balance."""

    def __init__(self, owner, balance=0):
        self.owner = owner
        self.__balance = balance

    @property
    def balance(self):
        return self.__balance
`;
const S2 = py`class BankAccount:
    """A bank account that protects its balance."""

    def __init__(self, owner, balance=0):
        self.owner = owner
        self.__balance = balance

    @property
    def balance(self):
        return self.__balance

    def deposit(self, amount):
        if amount > 0:
            self.__balance += amount
            return True
        return False

    def withdraw(self, amount):
        if 0 < amount <= self.__balance:
            self.__balance -= amount
            return True
        return False
`;
const S3 = py`class BankAccount:
    """A bank account that protects its balance."""
    bank_name = "Royal Bank of Pythonia"

    def __init__(self, owner, balance=0):
        self.owner = owner
        self.__balance = balance
        self.__history = []

    @property
    def balance(self):
        return self.__balance

    def deposit(self, amount):
        if amount > 0:
            self.__balance += amount
            self.__history.append(("deposit", amount))
            return True
        return False

    def withdraw(self, amount):
        if 0 < amount <= self.__balance:
            self.__balance -= amount
            self.__history.append(("withdraw", amount))
            return True
        return False

    def get_history(self):
        return list(self.__history)
`;
world.boss.solutions = [S1, S2, S3];

export default world;
