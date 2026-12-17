// World 3: Forest of Inheritance (subclasses, super(), overriding, isinstance, multi-level)
const py = String.raw;

const world = {
  id: "w3",
  name: "Forest of Inheritance",
  topic: "Inheritance",
  emoji: "🌲",
  color: "#0ead69",
  npc: { emoji: "🦉", name: "Old Owl Hoot" },
  intro: py`Deep in the **Forest of Lineage**, every creature inherits traits from its ancestors. Old Owl Hoot will teach you **inheritance**: building new classes on top of existing ones, so you write shared code once.`,
  quests: [
    {
      id: "w3q1",
      title: "The Family Tree",
      xp: 130,
      story: py`"Hoo-hoo! Wolves, foxes and bears are all **animals**: they all have a name and make a sound. Why write that code three times? Let a **child class** inherit it from a **parent class**."`,
      lesson: py`**Inheritance** lets a class (the *child* or *subclass*) get all the attributes and methods of another class (the *parent* or *superclass*).

\`\`\`
class Vehicle:
    def __init__(self, wheels):
        self.wheels = wheels

    def describe(self):
        return f"I have {self.wheels} wheels"

class Bike(Vehicle):     # Bike inherits from Vehicle
    pass

b = Bike(2)
print(b.describe())      # works: describe() is inherited
\`\`\`

This is an **"is-a"** relationship: a Bike *is a* Vehicle.

> In UML, inheritance is drawn as an arrow with a hollow triangle pointing at the parent.`,
      uml: {
        classes: [
          { name: "Animal", x: 90, y: 0, attrs: ["+ name: str", "+ sound: str"], methods: ["+ speak(): str"] },
          { name: "Wolf", x: 0, y: 140, attrs: [], methods: [] },
          { name: "Fox", x: 190, y: 140, attrs: [], methods: [] },
        ],
        links: [{ from: "Wolf", to: "Animal", kind: "inherit" }, { from: "Fox", to: "Animal", kind: "inherit" }],
      },
      example: py`class Tool:
    """Something you can use."""

    def __init__(self, name):
        self.name = name

    def use(self):
        return f"You use the {self.name}."


class Hammer(Tool):
    """A tool for hitting nails."""
    pass


h = Hammer("hammer")
print(h.use())
print(isinstance(h, Tool))`,
      task: py`1. Create a class \`Animal\` with \`__init__(self, name, sound)\` and a method \`speak()\` that returns e.g. \`"Grey says Awoo"\`.
2. Create two **subclasses** \`Wolf\` and \`Fox\` that inherit from \`Animal\` (their bodies can be just a docstring and \`pass\`).
3. Print \`Wolf("Grey", "Awoo").speak()\`.`,
      starter: py`class Animal:
    """A forest animal."""

    def __init__(self, name, sound):
        self.name = name
        self.sound = sound

    def speak(self):
        pass


# Create Wolf and Fox here
`,
      solution: py`class Animal:
    """A forest animal."""

    def __init__(self, name, sound):
        self.name = name
        self.sound = sound

    def speak(self):
        return f"{self.name} says {self.sound}"


class Wolf(Animal):
    """A wolf of the forest."""
    pass


class Fox(Animal):
    """A clever fox."""
    pass


print(Wolf("Grey", "Awoo").speak())`,
      tests: py`@test("speak() returns 'name says sound'")
def t1(k):
    a = k.make(k.cls("Animal"), "Bo", "Grr")
    k.eq(k.call(a.speak), "Bo says Grr", "speak()")

@test("Wolf and Fox inherit from Animal")
def t2(k):
    A = k.cls("Animal")
    k.ok(issubclass(k.cls("Wolf"), A), "Wolf should be written as class Wolf(Animal):")
    k.ok(issubclass(k.cls("Fox"), A), "Fox should be written as class Fox(Animal):")

@test("A Wolf can speak using the inherited method")
def t3(k):
    w = k.make(k.cls("Wolf"), "Grey", "Awoo")
    k.eq(k.call(w.speak), "Grey says Awoo", "Wolf speak()")

@test("Wolf and Fox don't copy the code: they really inherit it", hidden=True)
def t4(k):
    for n in ("Wolf", "Fox"):
        C = k.cls(n)
        k.ok("speak" not in C.__dict__ and "__init__" not in C.__dict__, f"{n} should inherit speak and __init__, not redefine them.")`,
      hints: [
        "`speak` returns `f\"{self.name} says {self.sound}\"`.",
        "Put the parent in brackets: `class Wolf(Animal):`.",
        "A subclass with nothing new needs only a docstring and `pass`. It inherits `__init__` and `speak`.",
      ],
      quiz: {
        q: "If `class Wolf(Animal):` has no methods of its own, what can a Wolf object do?",
        options: ["Everything an Animal can: it inherits all its methods", "Nothing: it has no methods", "Only `__init__`", "It causes an error"],
        answer: 0,
        why: "A subclass inherits all the parent's attributes and methods, so a Wolf can do everything an Animal can.",
      },
      codex: [
        { term: "inheritance", def: "A child class gets the attributes and methods of a parent class: `class Wolf(Animal):`. An \"is-a\" relationship." },
        { term: "superclass / subclass", def: "The parent class (superclass) and the class that inherits from it (subclass)." },
      ],
    },
    {
      id: "w3q2",
      title: "The Power of super()",
      xp: 140,
      story: py`"A dragon is a creature with a name and HP... *plus* fire power. The dragon's \`__init__\` should let the creature part set itself up first, using \`super()\`."`,
      lesson: py`When a child class needs **extra** attributes, it writes its own \`__init__\`. To still run the parent's setup, call \`super().__init__(...)\`:

\`\`\`
class Vehicle:
    def __init__(self, wheels):
        self.wheels = wheels

class Car(Vehicle):
    def __init__(self, wheels, brand):
        super().__init__(wheels)   # parent sets self.wheels
        self.brand = brand          # child adds its own
\`\`\`

\`super()\` means "the parent class". Using it avoids copying the parent's code, so if the parent changes, children stay correct.`,
      uml: {
        classes: [
          { name: "Creature", x: 0, y: 0, attrs: ["+ name: str", "+ hp: int"], methods: ["+ __init__(name, hp)"] },
          { name: "Dragon", x: 0, y: 150, attrs: ["+ fire_power: int"], methods: ["+ __init__(name, hp, fire_power)", "+ breathe_fire(): str"], w: 230 },
        ],
        links: [{ from: "Dragon", to: "Creature", kind: "inherit" }],
      },
      example: py`class Person:
    """A person with a name."""

    def __init__(self, name):
        self.name = name


class Pirate(Person):
    """A person with a ship."""

    def __init__(self, name, ship):
        super().__init__(name)
        self.ship = ship


p = Pirate("Jade", "Sea Wolf")
print(p.name, "sails the", p.ship)`,
      task: py`1. \`Creature\` has \`__init__(self, name, hp)\` storing both (given).
2. Create \`Dragon(Creature)\` with \`__init__(self, name, hp, fire_power)\` that calls \`super().__init__(name, hp)\` and stores \`fire_power\`.
3. Add \`breathe_fire()\` returning e.g. \`"Ember breathes fire for 40 damage!"\`.`,
      starter: py`class Creature:
    """A living creature."""

    def __init__(self, name, hp):
        self.name = name
        self.hp = hp


class Dragon(Creature):
    """A fire-breathing creature."""
    pass
`,
      solution: py`class Creature:
    """A living creature."""

    def __init__(self, name, hp):
        self.name = name
        self.hp = hp


class Dragon(Creature):
    """A fire-breathing creature."""

    def __init__(self, name, hp, fire_power):
        super().__init__(name, hp)
        self.fire_power = fire_power

    def breathe_fire(self):
        return f"{self.name} breathes fire for {self.fire_power} damage!"


ember = Dragon("Ember", 300, 40)
print(ember.breathe_fire())`,
      tests: py`@test("Dragon inherits from Creature")
def t1(k):
    k.ok(issubclass(k.cls("Dragon"), k.cls("Creature")), "Write class Dragon(Creature):")

@test("A Dragon has name, hp and fire_power")
def t2(k):
    d = k.make(k.cls("Dragon"), "Ember", 300, 40)
    k.eq((getattr(d, "name", None), getattr(d, "hp", None), getattr(d, "fire_power", None)), ("Ember", 300, 40), "(name, hp, fire_power)")

@test("Dragon's __init__ uses super()")
def t3(k):
    k.ok(k.uses(r"super\(\)\s*\.\s*__init__\("), "Call super().__init__(name, hp) inside Dragon's __init__.")

@test("breathe_fire() describes the attack")
def t4(k):
    d = k.make(k.cls("Dragon"), "Ember", 300, 40)
    k.eq(k.call(d.breathe_fire), "Ember breathes fire for 40 damage!", "breathe_fire()")

@test("Changes to Creature reach Dragon through super()", hidden=True)
def t5(k):
    C, D = k.cls("Creature"), k.cls("Dragon")
    old = C.__init__
    def new_init(self, name, hp):
        old(self, name, hp)
        self.tagged = True
    C.__init__ = new_init
    try:
        d = k.make(D, "X", 1, 2)
        k.ok(getattr(d, "tagged", False), "Dragon should run Creature's __init__ via super(), not copy it.")
    finally:
        C.__init__ = old`,
      hints: [
        "Give Dragon its own `def __init__(self, name, hp, fire_power):`.",
        "Its first line is `super().__init__(name, hp)`; then `self.fire_power = fire_power`.",
        "`breathe_fire` returns `f\"{self.name} breathes fire for {self.fire_power} damage!\"`.",
      ],
      quiz: {
        q: "What does `super().__init__(name, hp)` do inside a subclass's `__init__`?",
        options: ["Runs the parent class's `__init__` so it can set up its attributes", "Creates a second object", "Deletes the parent class", "Calls the subclass's `__init__` again"],
        answer: 0,
        why: "`super()` refers to the parent class, so this runs the parent's setup before the child adds its own attributes.",
      },
      codex: [
        { term: "super()", def: "Gives access to the parent class's methods. Most often: `super().__init__(...)` in a child's constructor." },
      ],
    },
    {
      id: "w3q3",
      title: "Spellbook Overrides",
      xp: 140,
      story: py`"Every spell can be cast, but a fire spell and an ice spell do it differently. A child can **override** a parent's method by writing its own version with the same name."`,
      lesson: py`**Overriding** means a subclass defines a method with the **same name** as one in its parent. The child's version replaces the parent's for objects of the child class.

\`\`\`
class Bird:
    def move(self):
        return "flies"

class Penguin(Bird):
    def move(self):            # overrides Bird.move
        return "waddles"

print(Bird().move())      # flies
print(Penguin().move())   # waddles
\`\`\`

Python looks for a method on the object's own class first, then its parent, then the parent's parent, and so on.`,
      uml: {
        classes: [
          { name: "Spell", x: 100, y: 0, attrs: ["+ name: str"], methods: ["+ cast(): str"] },
          { name: "FireSpell", x: 0, y: 140, attrs: [], methods: ["+ cast(): str"] },
          { name: "IceSpell", x: 200, y: 140, attrs: [], methods: ["+ cast(): str"] },
        ],
        links: [{ from: "FireSpell", to: "Spell", kind: "inherit" }, { from: "IceSpell", to: "Spell", kind: "inherit" }],
      },
      example: py`class Instrument:
    """A musical instrument."""

    def play(self):
        return "..."


class Drum(Instrument):
    """Boom boom."""

    def play(self):
        return "Boom!"


for thing in [Instrument(), Drum()]:
    print(thing.play())`,
      task: py`1. \`Spell\` has \`__init__(self, name)\` and \`cast()\` returning \`"Name sparkles faintly."\` (given).
2. Create \`FireSpell(Spell)\` overriding \`cast()\` to return \`"Name bursts into flames!"\`.
3. Create \`IceSpell(Spell)\` overriding \`cast()\` to return \`"Name freezes the air!"\`.`,
      starter: py`class Spell:
    """A basic magic spell."""

    def __init__(self, name):
        self.name = name

    def cast(self):
        return f"{self.name} sparkles faintly."
`,
      solution: py`class Spell:
    """A basic magic spell."""

    def __init__(self, name):
        self.name = name

    def cast(self):
        return f"{self.name} sparkles faintly."


class FireSpell(Spell):
    """A spell of fire."""

    def cast(self):
        return f"{self.name} bursts into flames!"


class IceSpell(Spell):
    """A spell of ice."""

    def cast(self):
        return f"{self.name} freezes the air!"


for spell in [Spell("Glow"), FireSpell("Inferno"), IceSpell("Frost")]:
    print(spell.cast())`,
      tests: py`@test("FireSpell and IceSpell inherit from Spell")
def t1(k):
    S = k.cls("Spell")
    k.ok(issubclass(k.cls("FireSpell"), S) and issubclass(k.cls("IceSpell"), S), "Both should be subclasses of Spell.")

@test("FireSpell overrides cast()")
def t2(k):
    k.eq(k.call(k.make(k.cls("FireSpell"), "Inferno").cast), "Inferno bursts into flames!", "FireSpell cast()")

@test("IceSpell overrides cast()")
def t3(k):
    k.eq(k.call(k.make(k.cls("IceSpell"), "Frost").cast), "Frost freezes the air!", "IceSpell cast()")

@test("A plain Spell still sparkles")
def t4(k):
    k.eq(k.call(k.make(k.cls("Spell"), "Glow").cast), "Glow sparkles faintly.", "Spell cast()")

@test("The subclasses reuse Spell's __init__", hidden=True)
def t5(k):
    for n in ("FireSpell", "IceSpell"):
        k.ok("__init__" not in k.cls(n).__dict__, f"{n} doesn't need its own __init__: it inherits Spell's.")`,
      hints: [
        "Write `class FireSpell(Spell):` and inside it a method called `cast(self)`.",
        "The overriding method uses the inherited name: `return f\"{self.name} bursts into flames!\"`.",
        "Do the same for `IceSpell`. Neither needs an `__init__`.",
      ],
      quiz: {
        q: "`Penguin` inherits from `Bird` and both define `move()`. Which runs for `Penguin().move()`?",
        options: ["Penguin's move()", "Bird's move()", "Both, one after the other", "Neither: it's an error"],
        answer: 0,
        why: "Python looks at the object's own class first. Penguin's version *overrides* Bird's.",
      },
      codex: [
        { term: "overriding", def: "A subclass redefines a method with the same name as the parent's, replacing it for its own objects." },
      ],
    },
    {
      id: "w3q4",
      title: "Enchanted Heirlooms",
      xp: 150,
      story: py`"Magic items are items too: they have a name and a value. But their description should say *everything* a normal item says, **plus** their enchantment. Don't replace the parent's work: **extend** it."`,
      lesson: py`An overriding method can call the parent's version with \`super()\`, then add to it:

\`\`\`
class Message:
    def text(self):
        return "Hello"

class LoudMessage(Message):
    def text(self):
        return super().text().upper() + "!!!"
\`\`\`

This is **extending** a method: reuse the parent's result instead of rewriting it.`,
      uml: {
        classes: [
          { name: "Item", x: 0, y: 0, attrs: ["+ name: str", "+ value: int"], methods: ["+ describe(): str"] },
          { name: "MagicItem", x: 0, y: 140, attrs: ["+ enchantment: str"], methods: ["+ describe(): str"] },
        ],
        links: [{ from: "MagicItem", to: "Item", kind: "inherit" }],
      },
      example: py`class Report:
    """A plain report."""

    def summary(self):
        return "Sales went up."


class DetailedReport(Report):
    """A report with extra detail."""

    def summary(self):
        return super().summary() + " Mostly in March."


print(DetailedReport().summary())`,
      task: py`1. \`Item\` has \`name\`, \`value\` and \`describe()\` returning e.g. \`"Sword (value 10)"\` (given).
2. Create \`MagicItem(Item)\` with \`__init__(self, name, value, enchantment)\` (use \`super()\`).
3. Override \`describe()\` to return the parent's description **plus** \`" [enchanted: fire]"\`, e.g. \`"Staff (value 50) [enchanted: fire]"\`. Use \`super().describe()\`.`,
      starter: py`class Item:
    """An item in the adventurer's bag."""

    def __init__(self, name, value):
        self.name = name
        self.value = value

    def describe(self):
        return f"{self.name} (value {self.value})"
`,
      solution: py`class Item:
    """An item in the adventurer's bag."""

    def __init__(self, name, value):
        self.name = name
        self.value = value

    def describe(self):
        return f"{self.name} (value {self.value})"


class MagicItem(Item):
    """An item with an enchantment."""

    def __init__(self, name, value, enchantment):
        super().__init__(name, value)
        self.enchantment = enchantment

    def describe(self):
        return super().describe() + f" [enchanted: {self.enchantment}]"


print(MagicItem("Staff", 50, "fire").describe())`,
      tests: py`@test("MagicItem inherits from Item and stores its enchantment")
def t1(k):
    M = k.cls("MagicItem")
    k.ok(issubclass(M, k.cls("Item")), "Write class MagicItem(Item):")
    m = k.make(M, "Staff", 50, "fire")
    k.eq((m.name, m.value, getattr(m, "enchantment", None)), ("Staff", 50, "fire"), "(name, value, enchantment)")

@test("describe() adds the enchantment")
def t2(k):
    m = k.make(k.cls("MagicItem"), "Staff", 50, "fire")
    k.eq(k.call(m.describe), "Staff (value 50) [enchanted: fire]", "describe()")

@test("describe() extends the parent with super().describe()")
def t3(k):
    k.ok(k.uses(r"super\(\)\s*\.\s*describe\("), "Call super().describe() in MagicItem.describe.")

@test("A change to Item.describe shows up in MagicItem too", hidden=True)
def t4(k):
    I, M = k.cls("Item"), k.cls("MagicItem")
    old = I.describe
    I.describe = lambda self: "ITEM"
    try:
        k.eq(k.make(M, "a", 1, "ice").describe(), "ITEM [enchanted: ice]", "describe() after changing Item")
    finally:
        I.describe = old`,
      hints: [
        "MagicItem's `__init__` calls `super().__init__(name, value)` and then stores `self.enchantment`.",
        "In `describe`, get the parent's text with `super().describe()`.",
        "Return it joined with the extra part: `super().describe() + f\" [enchanted: {self.enchantment}]\"`.",
      ],
      quiz: {
        q: "Why use `super().describe()` inside an overriding `describe()`?",
        options: ["To reuse the parent's result and add to it, instead of copying code", "Because overriding methods can't use self", "To call the method twice", "To stop the parent's method from running"],
        answer: 0,
        why: "Calling the parent's version keeps one source of truth: if Item's description changes, MagicItem's follows.",
      },
      codex: [
        { term: "extending a method", def: "Overriding a method but calling `super().method()` inside it, so you add to the parent's behaviour rather than replace it." },
      ],
    },
    {
      id: "w3q5",
      title: "The Archer Lineage",
      xp: 150,
      story: py`"Our army has units, archers, and master archers, who are archers too! I need to count every archer, masters included. Ask each unit: **are you an archer?**"`,
      lesson: py`Inheritance can have **several levels**: \`MasterArcher\` → \`Archer\` → \`Unit\`. A MasterArcher is an Archer *and* a Unit.

- \`isinstance(obj, Class)\` is \`True\` if \`obj\` was made from \`Class\` **or any subclass** of it.
- \`issubclass(Child, Parent)\` checks classes instead of objects.

\`\`\`
class Shape: pass
class Square(Shape): pass
class Cube(Square): pass

c = Cube()
print(isinstance(c, Square))   # True
print(isinstance(c, Shape))    # True
print(type(c) == Square)       # False: type() only matches exactly
\`\`\`

> Prefer \`isinstance\` over \`type(x) == ...\`: it respects inheritance.`,
      uml: {
        classes: [
          { name: "Unit", x: 0, y: 0, attrs: ["+ name: str"], methods: ["+ attack(): int"] },
          { name: "Archer", x: 0, y: 125, attrs: ["+ arrows: int"], methods: ["+ attack(): int"] },
          { name: "MasterArcher", x: 0, y: 250, attrs: [], methods: ["+ attack(): int"] },
        ],
        links: [{ from: "Archer", to: "Unit", kind: "inherit" }, { from: "MasterArcher", to: "Archer", kind: "inherit" }],
      },
      example: py`class Food: pass
class Fruit(Food): pass
class Apple(Fruit): pass

basket = [Food(), Fruit(), Apple(), Apple()]
fruits = [x for x in basket if isinstance(x, Fruit)]
print(len(fruits))  # 3`,
      task: py`1. \`Unit(name)\` has \`attack()\` returning 5 (given).
2. Create \`Archer(Unit)\` with \`__init__(self, name, arrows=10)\` (use \`super()\`) and \`attack()\` returning **10**.
3. Create \`MasterArcher(Archer)\` whose \`attack()\` returns **double** the archer's attack (use \`super().attack()\`).
4. Write a function \`count_archers(units)\` returning how many units are archers, **including** master archers.`,
      starter: py`class Unit:
    """A unit in the royal army."""

    def __init__(self, name):
        self.name = name

    def attack(self):
        return 5


def count_archers(units):
    pass
`,
      solution: py`class Unit:
    """A unit in the royal army."""

    def __init__(self, name):
        self.name = name

    def attack(self):
        return 5


class Archer(Unit):
    """A unit that shoots arrows."""

    def __init__(self, name, arrows=10):
        super().__init__(name)
        self.arrows = arrows

    def attack(self):
        return 10


class MasterArcher(Archer):
    """An archer with double the power."""

    def attack(self):
        return super().attack() * 2


def count_archers(units):
    return sum(1 for unit in units if isinstance(unit, Archer))


army = [Unit("Pip"), Archer("Lia"), MasterArcher("Rowan")]
print(count_archers(army))`,
      tests: py`@test("The class chain is MasterArcher → Archer → Unit")
def t1(k):
    U, A, M = k.cls("Unit"), k.cls("Archer"), k.cls("MasterArcher")
    k.ok(issubclass(A, U), "Archer should inherit from Unit.")
    k.ok(A in M.__bases__, "MasterArcher should inherit from Archer.")

@test("Archer stores arrows (default 10) and attacks for 10")
def t2(k):
    a = k.make(k.cls("Archer"), "Lia")
    k.eq((a.name, getattr(a, "arrows", None)), ("Lia", 10), "(name, arrows)")
    k.eq(k.call(a.attack), 10, "Archer attack()")

@test("MasterArcher attacks for double, using super()")
def t3(k):
    k.eq(k.call(k.make(k.cls("MasterArcher"), "Rowan").attack), 20, "MasterArcher attack()")
    k.ok(k.uses(r"super\(\)\s*\.\s*attack\("), "Use super().attack() in MasterArcher.")

@test("count_archers() counts archers and master archers")
def t4(k):
    U, A, M = k.cls("Unit"), k.cls("Archer"), k.cls("MasterArcher")
    units = [k.make(U, "a"), k.make(A, "b"), k.make(M, "c"), k.make(U, "d"), k.make(M, "e")]
    k.eq(k.call(k.func("count_archers"), units), 3, "count_archers(...)")

@test("count_archers() is 0 when there are none", hidden=True)
def t5(k):
    U = k.cls("Unit")
    k.eq(k.call(k.func("count_archers"), [k.make(U, "a")]), 0, "count_archers([Unit])")
    k.eq(k.call(k.func("count_archers"), []), 0, "count_archers([])")`,
      hints: [
        "`class Archer(Unit):` with an `__init__` that calls `super().__init__(name)` and stores `arrows`.",
        "`class MasterArcher(Archer):` needs only `attack`, returning `super().attack() * 2`.",
        "In `count_archers`, count units where `isinstance(unit, Archer)` is True. That includes master archers automatically.",
      ],
      quiz: {
        q: "`MasterArcher` inherits from `Archer`, which inherits from `Unit`. What is `isinstance(MasterArcher('x'), Unit)`?",
        options: ["True", "False", "Error", "Only True if Unit is imported"],
        answer: 0,
        why: "`isinstance` follows the whole inheritance chain: a MasterArcher is an Archer, and an Archer is a Unit.",
      },
      codex: [
        { term: "isinstance(obj, Class)", def: "True if obj is a Class or any subclass of it. Respects inheritance, unlike `type(obj) == Class`." },
        { term: "multi-level inheritance", def: "A chain of inheritance: C inherits from B, which inherits from A. C gets everything from both." },
      ],
    },
  ],
  boss: {
    id: "w3boss",
    name: "The Hydra of Hierarchies",
    title: "The Hydra rises from the swamp",
    emoji: "🐉",
    xp: 340,
    story: py`A three-headed hydra blocks the forest path. Each head can only be cut off by a well-designed **class hierarchy**: a party of heroes who share a parent class but fight in their own ways.`,
    starter: py`# Stage 1: Character


# Stage 2: Warrior and Mage


# Stage 3: Healer and team_alive
`,
    stages: [
      {
        title: "The common ancestor",
        task: py`Create a class \`Character\`:
- \`__init__(self, name, hp)\` stores both.
- \`take_damage(amount)\` lowers \`hp\` by \`amount\`, never below 0.
- \`is_alive()\` returns \`hp > 0\`.`,
        hints: ["`self.hp = max(0, self.hp - amount)` keeps it from going negative.", "`is_alive` is `return self.hp > 0`."],
        tests: py`@test("Stage 1: Character takes damage")
def h1a(k):
    c = k.make(k.cls("Character"), "Kai", 50)
    k.call(c.take_damage, 20)
    k.eq(c.hp, 30, "hp after 20 damage")
    k.call(c.take_damage, 100)
    k.eq(c.hp, 0, "hp after too much damage")
    k.eq(k.call(c.is_alive), False, "is_alive() at 0 hp")`,
      },
      {
        title: "Warrior and Mage",
        task: py`Create two subclasses of \`Character\`:
- \`Warrior(name, hp, armor)\`: **overrides** \`take_damage\` so damage is reduced by \`armor\` (never below 0 damage), then uses \`super().take_damage(...)\`.
- \`Mage(name, hp, mana=30)\`: \`cast(target)\` costs **10 mana** and deals **25 damage** to \`target\` (call \`target.take_damage(25)\`) and returns \`True\`. With less than 10 mana it does nothing and returns \`False\`.`,
        hints: [
          "Warrior: `super().take_damage(max(0, amount - self.armor))`.",
          "Mage.cast: `if self.mana < 10: return False`, otherwise subtract 10 mana, damage the target, `return True`.",
        ],
        tests: py`@test("Stage 2: Warrior's armor blocks damage")
def h2a(k):
    W = k.cls("Warrior")
    k.ok(issubclass(W, k.cls("Character")), "Warrior should inherit from Character.")
    w = k.make(W, "Bron", 100, 5)
    k.call(w.take_damage, 12)
    k.eq(w.hp, 93, "hp after 12 damage with 5 armor")
    k.call(w.take_damage, 3)
    k.eq(w.hp, 93, "hp after a hit weaker than the armor")

@test("Stage 2: Mage casts spells with mana")
def h2b(k):
    M = k.cls("Mage")
    k.ok(issubclass(M, k.cls("Character")), "Mage should inherit from Character.")
    m = k.make(M, "Iri", 60)
    t = k.make(k.cls("Character"), "Dummy", 100)
    k.eq(k.call(m.cast, t), True, "the first cast")
    k.eq((t.hp, m.mana), (75, 20), "(target hp, mage mana) after one cast")
    m.cast(t); m.cast(t)
    k.eq(k.call(m.cast, t), False, "casting with no mana left")
    k.eq(t.hp, 25, "target hp after three casts")

@test("Stage 2: a Warrior hit by a Mage uses its armor", hidden=True)
def h2c(k):
    m = k.make(k.cls("Mage"), "Iri", 60)
    w = k.make(k.cls("Warrior"), "Bron", 100, 5)
    m.cast(w)
    k.eq(w.hp, 80, "warrior hp after a 25-damage spell with 5 armor")`,
      },
      {
        title: "Heal the party",
        task: py`- Create \`Healer(Character)\` with \`heal(target, amount)\` that adds \`amount\` to the target's hp, but **only if the target is alive** (fallen characters can't be healed). Return \`True\` if healed, otherwise \`False\`.
- Write a function \`team_alive(team)\` that returns how many characters in the list are alive.`,
        hints: [
          "In heal: `if not target.is_alive(): return False`, then `target.hp += amount` and `return True`.",
          "`team_alive` can be `sum(1 for c in team if c.is_alive())`.",
        ],
        tests: py`@test("Stage 3: Healer heals living allies only")
def h3a(k):
    H = k.cls("Healer")
    k.ok(issubclass(H, k.cls("Character")), "Healer should inherit from Character.")
    h = k.make(H, "Sol", 40)
    ally = k.make(k.cls("Character"), "Kai", 10)
    k.eq(k.call(h.heal, ally, 15), True, "healing a living ally")
    k.eq(ally.hp, 25, "ally hp after healing")
    ally.take_damage(100)
    k.eq(k.call(h.heal, ally, 15), False, "healing a fallen ally")
    k.eq(ally.hp, 0, "fallen ally hp")

@test("Stage 3: team_alive() counts survivors of every class")
def h3b(k):
    team = [k.make(k.cls("Warrior"), "a", 10, 1), k.make(k.cls("Mage"), "b", 0), k.make(k.cls("Healer"), "c", 5)]
    k.eq(k.call(k.func("team_alive"), team), 2, "team_alive(team)")`,
      },
    ],
    solutions: [],
    outro: py`With a final strike, the last hydra head falls! Old Owl Hoot hoots with joy: "Parent classes, \`super()\`, overriding, \`isinstance\`: one hierarchy, many kinds of hero. That's **inheritance**." Strange shimmering caves lie beyond the forest...`,
  },
};

const CHAR = py`class Character:
    """A member of the adventuring party."""

    def __init__(self, name, hp):
        self.name = name
        self.hp = hp

    def take_damage(self, amount):
        self.hp = max(0, self.hp - amount)

    def is_alive(self):
        return self.hp > 0`;
const WM = py`class Warrior(Character):
    """A tough fighter whose armor blocks damage."""

    def __init__(self, name, hp, armor):
        super().__init__(name, hp)
        self.armor = armor

    def take_damage(self, amount):
        super().take_damage(max(0, amount - self.armor))


class Mage(Character):
    """A spellcaster who uses mana."""

    def __init__(self, name, hp, mana=30):
        super().__init__(name, hp)
        self.mana = mana

    def cast(self, target):
        if self.mana < 10:
            return False
        self.mana -= 10
        target.take_damage(25)
        return True`;
const HEAL = py`class Healer(Character):
    """A character who restores allies' hp."""

    def heal(self, target, amount):
        if not target.is_alive():
            return False
        target.hp += amount
        return True


def team_alive(team):
    return sum(1 for member in team if member.is_alive())`;
world.boss.solutions = [CHAR + "\n", `${CHAR}\n\n\n${WM}\n`, `${CHAR}\n\n\n${WM}\n\n\n${HEAL}\n`];

export default world;
