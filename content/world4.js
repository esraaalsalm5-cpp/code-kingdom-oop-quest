// World 4: Shapeshifter Caves (polymorphism, duck typing, dunder methods)
const py = String.raw;

const world = {
  id: "w4",
  name: "Shapeshifter Caves",
  topic: "Polymorphism",
  emoji: "🌀",
  color: "#7c5cff",
  npc: { emoji: "🦎", name: "Mirra the Mimic" },
  intro: py`In the glittering **Shapeshifter Caves**, nothing keeps one form for long. Mirra the Mimic will teach you **polymorphism**: one piece of code that works with many different kinds of object, plus the *magic methods* that let your objects act like Python's own types.`,
  quests: [
    {
      id: "w4q1",
      title: "Many Shapes, One Call",
      xp: 150,
      story: py`"Each crystal in these caves has a different shape: circles, squares, triangles. The miners want the **total area** of a whole pile. One function, many shapes!"`,
      lesson: py`**Polymorphism** ("many forms") means different classes provide the **same method name**, so code can call that method without caring which class it has.

\`\`\`
class Dog:
    def sound(self):
        return "Woof"

class Cow:
    def sound(self):
        return "Moo"

for animal in [Dog(), Cow()]:
    print(animal.sound())   # each object answers in its own way
\`\`\`

The loop doesn't use \`if\` to check the type: each object knows how to do its own job. Add a new shape class later and the loop still works.`,
      uml: {
        classes: [
          { name: "Circle", x: 0, y: 0, attrs: ["+ radius"], methods: ["+ area(): float"], w: 150 },
          { name: "Square", x: 165, y: 0, attrs: ["+ side"], methods: ["+ area(): float"], w: 150 },
          { name: "Triangle", x: 330, y: 0, attrs: ["+ base", "+ height"], methods: ["+ area(): float"], w: 150 },
        ],
      },
      example: py`class Car:
    """Drives on roads."""

    def travel(self):
        return "vroom"


class Boat:
    """Sails on water."""

    def travel(self):
        return "splash"


for vehicle in [Car(), Boat(), Car()]:
    print(vehicle.travel())`,
      task: py`Create three classes, each with an \`area()\` method:
- \`Circle(radius)\`: area is \`3.14159 * radius ** 2\`
- \`Square(side)\`: area is \`side * side\`
- \`Triangle(base, height)\`: area is \`0.5 * base * height\`

Then write a function \`total_area(shapes)\` that returns the sum of the areas of all the shapes in a list, **without** checking their types.`,
      starter: py`class Circle:
    """A round crystal."""

    def __init__(self, radius):
        self.radius = radius


def total_area(shapes):
    pass
`,
      solution: py`class Circle:
    """A round crystal."""

    def __init__(self, radius):
        self.radius = radius

    def area(self):
        return 3.14159 * self.radius ** 2


class Square:
    """A square crystal."""

    def __init__(self, side):
        self.side = side

    def area(self):
        return self.side * self.side


class Triangle:
    """A triangular crystal."""

    def __init__(self, base, height):
        self.base = base
        self.height = height

    def area(self):
        return 0.5 * self.base * self.height


def total_area(shapes):
    return sum(shape.area() for shape in shapes)


print(total_area([Circle(1), Square(2), Triangle(4, 3)]))`,
      tests: py`@test("Each shape calculates its own area")
def t1(k):
    k.ok(abs(k.call(k.make(k.cls("Circle"), 2).area) - 12.56636) < 0.001, "Circle(2).area() should be about 12.566.")
    k.eq(k.call(k.make(k.cls("Square"), 3).area), 9, "Square(3).area()")
    k.eq(k.call(k.make(k.cls("Triangle"), 4, 5).area), 10, "Triangle(4, 5).area()")

@test("total_area() adds up a mixed list")
def t2(k):
    shapes = [k.make(k.cls("Square"), 2), k.make(k.cls("Triangle"), 2, 2), k.make(k.cls("Square"), 1)]
    k.eq(k.call(k.func("total_area"), shapes), 7, "total_area of squares 2 and 1 plus triangle 2x2")

@test("total_area() works with a brand-new shape it has never seen", hidden=True)
def t3(k):
    class Hexagon:
        def area(self):
            return 100
    k.eq(k.call(k.func("total_area"), [Hexagon(), k.make(k.cls("Square"), 1)]), 101, "total_area with a new shape class")

@test("total_area([]) is 0", hidden=True)
def t4(k):
    k.eq(k.call(k.func("total_area"), []), 0, "total_area([])")`,
      hints: [
        "Each class needs its own `__init__` and an `area(self)` method using its own attributes.",
        "In `total_area`, don't use `isinstance` or `if`: just call `shape.area()` on every shape.",
        "`return sum(shape.area() for shape in shapes)` does it in one line.",
      ],
      quiz: {
        q: "What is polymorphism?",
        options: ["Different classes answering the same method call in their own way", "A class with many attributes", "Copying a class many times", "Changing a variable's type"],
        answer: 0,
        why: "Polymorphism lets one piece of code (like `shape.area()`) work with many kinds of object.",
      },
      codex: [
        { term: "polymorphism", def: "Many classes share a method name, so one piece of code can work with all of them: `for s in shapes: s.area()`." },
      ],
    },
    {
      id: "w4q2",
      title: "If It Quacks...",
      xp: 150,
      story: py`"A duck, a robot and a parrot walk into a cave choir. None of them are related, but they can all **sing**. In Python, that's all that matters!"`,
      lesson: py`Python uses **duck typing**: *"If it walks like a duck and quacks like a duck, it's a duck."*

Objects don't need a shared parent class to be used the same way. They just need the **method you call**.

\`\`\`
class Kettle:
    def make_noise(self):
        return "Whistle!"

class Baby:
    def make_noise(self):
        return "Waaah!"

def disturb(things):
    return [t.make_noise() for t in things]
\`\`\`

\`Kettle\` and \`Baby\` share no parent class, but \`disturb\` works with both.

> Inheritance is one way to get polymorphism; duck typing is another. Python is happy with either.`,
      example: py`class File:
    """Something you can read."""

    def read(self):
        return "file contents"


class Webpage:
    """Also something you can read."""

    def read(self):
        return "<html>...</html>"


for source in [File(), Webpage()]:
    print(source.read())`,
      task: py`1. Create three **unrelated** classes \`Duck\`, \`Robot\` and \`Parrot\` (no shared parent). Each has a method \`sing()\`:
   - Duck returns \`"Quack!"\`
   - Robot returns \`"Beep boop!"\`
   - Parrot(word) returns its word twice, e.g. \`Parrot("Hello").sing()\` gives \`"Hello Hello"\`
2. Write a function \`choir(singers)\` that returns a list of what each singer sings, in order.`,
      starter: py`class Duck:
    """A cave duck."""


def choir(singers):
    pass
`,
      solution: py`class Duck:
    """A cave duck."""

    def sing(self):
        return "Quack!"


class Robot:
    """A singing robot."""

    def sing(self):
        return "Beep boop!"


class Parrot:
    """A parrot that repeats a word."""

    def __init__(self, word):
        self.word = word

    def sing(self):
        return f"{self.word} {self.word}"


def choir(singers):
    return [singer.sing() for singer in singers]


print(choir([Duck(), Robot(), Parrot("Hello")]))`,
      tests: py`@test("Each singer sings its own song")
def t1(k):
    k.eq(k.call(k.make(k.cls("Duck")).sing), "Quack!", "Duck().sing()")
    k.eq(k.call(k.make(k.cls("Robot")).sing), "Beep boop!", "Robot().sing()")
    k.eq(k.call(k.make(k.cls("Parrot"), "Hi").sing), "Hi Hi", "Parrot('Hi').sing()")

@test("choir() collects the songs in order")
def t2(k):
    s = [k.make(k.cls("Robot")), k.make(k.cls("Duck")), k.make(k.cls("Parrot"), "Yo")]
    k.eq(k.call(k.func("choir"), s), ["Beep boop!", "Quack!", "Yo Yo"], "choir(...)")

@test("The classes are unrelated (duck typing, not inheritance)")
def t3(k):
    for n in ("Duck", "Robot", "Parrot"):
        k.eq(k.cls(n).__bases__, (object,), f"{n}'s parent classes")

@test("choir() works with any object that can sing", hidden=True)
def t4(k):
    class Kettle:
        def sing(self):
            return "Wheee"
    k.eq(k.call(k.func("choir"), [Kettle()]), ["Wheee"], "choir([Kettle()])")`,
      hints: [
        "Each class just needs a `sing(self)` method. Only Parrot needs an `__init__` (to store the word).",
        "Parrot's sing: `return f\"{self.word} {self.word}\"`.",
        "choir: `return [singer.sing() for singer in singers]`.",
      ],
      quiz: {
        q: "What does duck typing mean in Python?",
        options: ["An object can be used if it has the method you need, whatever its class", "Every class must inherit from Duck", "Objects must declare their type", "Types are checked before the program runs"],
        answer: 0,
        why: "Python cares whether the object *can do* what you ask (has the method), not what class it is.",
      },
      codex: [
        { term: "duck typing", def: "If an object has the method you call, it works, even with no shared parent class. \"If it quacks like a duck...\"" },
      ],
    },
    {
      id: "w4q3",
      title: "Gems That Speak",
      xp: 150,
      story: py`"Print a gem and all you see is \`<__main__.Gem object at 0x7f...>\`. Ugly! Teach your gems to describe themselves with Python's **magic methods**."`,
      lesson: py`**Magic methods** (or *dunder* methods, for "double underscore") let your objects work with Python's built-in features.

- \`__str__(self)\`: a friendly description for users. Used by \`print(obj)\` and \`str(obj)\`.
- \`__repr__(self)\`: an exact description for programmers. Used by \`repr(obj)\` and when objects are shown inside lists. Ideally it looks like the code that would recreate the object.

\`\`\`
class Point:
    def __init__(self, x, y):
        self.x, self.y = x, y

    def __str__(self):
        return f"({self.x}, {self.y})"

    def __repr__(self):
        return f"Point({self.x}, {self.y})"

p = Point(2, 3)
print(p)        # (2, 3)
print([p])      # [Point(2, 3)]
\`\`\`

> In an f-string, \`{self.name!r}\` adds quotes around text, handy for \`__repr__\`.`,
      uml: { classes: [{ name: "Gem", x: 0, y: 0, attrs: ["+ name: str", "+ value: int"], methods: ["+ __str__(): str", "+ __repr__(): str"] }] },
      example: py`class Song:
    """A song with a title and artist."""

    def __init__(self, title, artist):
        self.title = title
        self.artist = artist

    def __str__(self):
        return f"{self.title} by {self.artist}"

    def __repr__(self):
        return f"Song({self.title!r}, {self.artist!r})"


s = Song("Starlight", "Muse")
print(s)
print([s])`,
      task: py`Create a class \`Gem(name, value)\` with:
- \`__str__\` returning e.g. \`"Ruby (50 gold)"\`
- \`__repr__\` returning e.g. \`"Gem('Ruby', 50)"\`

Then \`print(Gem("Ruby", 50))\`.`,
      starter: py`class Gem:
    """A precious gem."""

    def __init__(self, name, value):
        self.name = name
        self.value = value


print(Gem("Ruby", 50))
`,
      solution: py`class Gem:
    """A precious gem."""

    def __init__(self, name, value):
        self.name = name
        self.value = value

    def __str__(self):
        return f"{self.name} ({self.value} gold)"

    def __repr__(self):
        return f"Gem({self.name!r}, {self.value})"


print(Gem("Ruby", 50))
print([Gem("Opal", 20)])`,
      tests: py`@test("str() of a gem is friendly")
def t1(k):
    k.eq(str(k.make(k.cls("Gem"), "Ruby", 50)), "Ruby (50 gold)", "str(Gem('Ruby', 50))")

@test("repr() of a gem looks like code")
def t2(k):
    k.eq(repr(k.make(k.cls("Gem"), "Ruby", 50)), "Gem('Ruby', 50)", "repr(Gem('Ruby', 50))")

@test("Gems show their repr inside lists")
def t3(k):
    G = k.cls("Gem")
    k.eq(str([k.make(G, "Opal", 20), k.make(G, "Jade", 5)]), "[Gem('Opal', 20), Gem('Jade', 5)]", "a printed list of gems")

@test("print() shows the friendly version")
def t4(k):
    k.out_has("Ruby (50 gold)")

@test("repr() can rebuild the gem", hidden=True)
def t5(k):
    G = k.cls("Gem")
    g = eval(repr(k.make(G, "Moon Stone", 7)), {"Gem": G})
    k.eq((g.name, g.value), ("Moon Stone", 7), "the gem rebuilt from its repr")`,
      hints: [
        "Add `def __str__(self):` returning `f\"{self.name} ({self.value} gold)\"`.",
        "Add `def __repr__(self):` too. The name needs quotes around it.",
        "Use `!r` to add the quotes: `f\"Gem({self.name!r}, {self.value})\"`.",
      ],
      quiz: {
        q: "Which magic method does `print(obj)` use?",
        options: ["`__str__`", "`__init__`", "`__repr__` only", "`__print__`"],
        answer: 0,
        why: "`print` uses `__str__` (falling back to `__repr__` if there's no `__str__`).",
      },
      codex: [
        { term: "magic / dunder methods", def: "Methods with double underscores, like `__init__` and `__str__`, that Python calls for you in special situations." },
        { term: "__str__ and __repr__", def: "`__str__` is the friendly text for `print`; `__repr__` is the exact, code-like text for programmers and lists." },
      ],
    },
    {
      id: "w4q4",
      title: "The Coin Alchemist",
      xp: 160,
      story: py`"The cave merchants want to add coin purses with \`+\` and compare them with \`==\`, just like numbers. Can you teach your objects to use **operators**?"`,
      lesson: py`Operators call magic methods too:

- \`a + b\` -> \`a.__add__(b)\`
- \`a == b\` -> \`a.__eq__(b)\`
- \`a < b\` -> \`a.__lt__(b)\` (and then \`sorted()\` works too!)

\`\`\`
class Vector:
    def __init__(self, x, y):
        self.x, self.y = x, y

    def __add__(self, other):
        return Vector(self.x + other.x, self.y + other.y)  # a NEW object

    def __eq__(self, other):
        return isinstance(other, Vector) and (self.x, self.y) == (other.x, other.y)
\`\`\`

> \`__add__\` should return a **new** object and leave both originals unchanged, just like \`2 + 3\` doesn't change 2.

> Without \`__eq__\`, \`==\` only checks if two variables are the *very same object*.`,
      uml: { classes: [{ name: "Coins", x: 0, y: 0, attrs: ["+ amount: int"], methods: ["+ __add__(other): Coins", "+ __eq__(other): bool", "+ __lt__(other): bool", "+ __repr__(): str"] }] },
      example: py`class Length:
    """A length in metres."""

    def __init__(self, metres):
        self.metres = metres

    def __add__(self, other):
        return Length(self.metres + other.metres)

    def __eq__(self, other):
        return isinstance(other, Length) and self.metres == other.metres

    def __repr__(self):
        return f"Length({self.metres})"


print(Length(2) + Length(3))
print(Length(5) == Length(5))`,
      task: py`Create a class \`Coins(amount)\` with:
- \`__add__\`: \`Coins(3) + Coins(4)\` returns a **new** \`Coins(7)\`
- \`__eq__\`: two Coins are equal if their amounts are equal (and comparing with something that isn't Coins gives \`False\`)
- \`__lt__\`: \`Coins(2) < Coins(5)\` is \`True\`
- \`__repr__\`: returns e.g. \`"Coins(7)"\``,
      starter: py`class Coins:
    """A purse of coins."""

    def __init__(self, amount):
        self.amount = amount
`,
      solution: py`class Coins:
    """A purse of coins."""

    def __init__(self, amount):
        self.amount = amount

    def __add__(self, other):
        return Coins(self.amount + other.amount)

    def __eq__(self, other):
        return isinstance(other, Coins) and self.amount == other.amount

    def __lt__(self, other):
        return self.amount < other.amount

    def __repr__(self):
        return f"Coins({self.amount})"


print(Coins(3) + Coins(4))
print(sorted([Coins(9), Coins(1), Coins(5)]))`,
      tests: py`@test("+ adds two purses into a new Coins")
def t1(k):
    C = k.cls("Coins")
    a, b = k.make(C, 3), k.make(C, 4)
    total = a + b
    k.ok(isinstance(total, C), "a + b should give a Coins object.")
    k.eq(total.amount, 7, "(Coins(3) + Coins(4)).amount")
    k.eq((a.amount, b.amount), (3, 4), "the original purses after adding")

@test("== compares amounts")
def t2(k):
    C = k.cls("Coins")
    k.eq(k.make(C, 5) == k.make(C, 5), True, "Coins(5) == Coins(5)")
    k.eq(k.make(C, 5) == k.make(C, 6), False, "Coins(5) == Coins(6)")

@test("Comparing with something that isn't Coins is False")
def t3(k):
    k.eq(k.make(k.cls("Coins"), 5) == 5, False, "Coins(5) == 5")

@test("< works, so lists of Coins can be sorted")
def t4(k):
    C = k.cls("Coins")
    k.eq(k.make(C, 2) < k.make(C, 5), True, "Coins(2) < Coins(5)")
    k.eq([c.amount for c in sorted([k.make(C, 9), k.make(C, 1), k.make(C, 5)])], [1, 5, 9], "the sorted amounts")

@test("repr shows Coins(amount)", hidden=True)
def t5(k):
    k.eq(repr(k.make(k.cls("Coins"), 7)), "Coins(7)", "repr(Coins(7))")`,
      hints: [
        "`__add__(self, other)` returns `Coins(self.amount + other.amount)`.",
        "`__eq__` must handle non-Coins: `return isinstance(other, Coins) and self.amount == other.amount`.",
        "`__lt__` returns `self.amount < other.amount`, and `__repr__` returns `f\"Coins({self.amount})\"`.",
      ],
      quiz: {
        q: "Which method runs when Python evaluates `a + b` for your objects?",
        options: ["`a.__add__(b)`", "`b.__add__(a)` always", "`a.__plus__(b)`", "`Coins.add(a, b)`"],
        answer: 0,
        why: "`a + b` calls `a.__add__(b)`. This is called *operator overloading*.",
      },
      codex: [
        { term: "operator overloading", def: "Defining `__add__`, `__eq__`, `__lt__`, etc. so operators like `+`, `==` and `<` work on your objects." },
      ],
    },
    {
      id: "w4q5",
      title: "The Bottomless Backpack",
      xp: 160,
      story: py`"A shapeshifting backpack! It should work like a real Python container: \`len(pack)\` tells you how many items are in it, and \`"rope" in pack\` checks for an item."`,
      lesson: py`More magic methods let objects behave like containers:

- \`__len__(self)\` is used by \`len(obj)\` and must return a whole number.
- \`__contains__(self, item)\` is used by \`item in obj\` and returns True or False.
- \`__iter__(self)\` is used by \`for x in obj:\`. Returning \`iter(some_list)\` is the easy way.

\`\`\`
class Playlist:
    def __init__(self):
        self._songs = []

    def add(self, song):
        self._songs.append(song)

    def __len__(self):
        return len(self._songs)

    def __contains__(self, song):
        return song in self._songs

    def __iter__(self):
        return iter(self._songs)
\`\`\``,
      uml: { classes: [{ name: "Backpack", x: 0, y: 0, attrs: ["- _items: list"], methods: ["+ add(item)", "+ __len__(): int", "+ __contains__(item): bool", "+ __iter__()"], w: 200 }] },
      example: py`class Team:
    """A team of players."""

    def __init__(self, *players):
        self._players = list(players)

    def __len__(self):
        return len(self._players)

    def __contains__(self, name):
        return name in self._players


t = Team("Ada", "Bo", "Cy")
print(len(t), "Bo" in t, "Zed" in t)`,
      task: py`Create a class \`Backpack\`:
- \`__init__\` starts an internal list \`_items\`.
- \`add(item)\` puts an item in.
- \`__len__\` returns the number of items.
- \`__contains__(item)\` returns whether the item is inside.
- \`__iter__\` lets you loop over the items in the order they were added.`,
      starter: py`class Backpack:
    """A magic backpack that behaves like a container."""

    def __init__(self):
        self._items = []

    def add(self, item):
        self._items.append(item)
`,
      solution: py`class Backpack:
    """A magic backpack that behaves like a container."""

    def __init__(self):
        self._items = []

    def add(self, item):
        self._items.append(item)

    def __len__(self):
        return len(self._items)

    def __contains__(self, item):
        return item in self._items

    def __iter__(self):
        return iter(self._items)


pack = Backpack()
pack.add("rope")
pack.add("torch")
print(len(pack), "rope" in pack)
for thing in pack:
    print(thing)`,
      tests: py`@test("len() counts the items")
def t1(k):
    b = k.make(k.cls("Backpack"))
    k.eq(len(b), 0, "len of an empty backpack")
    b.add("rope"); b.add("torch")
    k.eq(len(b), 2, "len after adding 2 items")

@test("in checks for an item")
def t2(k):
    b = k.make(k.cls("Backpack"))
    b.add("rope")
    k.eq("rope" in b, True, "'rope' in backpack")
    k.eq("sword" in b, False, "'sword' in backpack")

@test("You can loop over the backpack")
def t3(k):
    b = k.make(k.cls("Backpack"))
    for x in ("map", "apple", "key"):
        b.add(x)
    k.eq(list(b), ["map", "apple", "key"], "list(backpack)")

@test("Two backpacks don't share items", hidden=True)
def t4(k):
    B = k.cls("Backpack")
    a, b = k.make(B), k.make(B)
    a.add("x")
    k.eq(len(b), 0, "len of the other backpack")`,
      hints: [
        "`__len__` returns `len(self._items)`.",
        "`__contains__(self, item)` returns `item in self._items`.",
        "`__iter__` returns `iter(self._items)`.",
      ],
      quiz: {
        q: "Which magic method makes `len(obj)` work?",
        options: ["`__len__`", "`__size__`", "`__count__`", "`__length__`"],
        answer: 0,
        why: "`len(obj)` calls `obj.__len__()`, which must return a whole number.",
      },
      codex: [
        { term: "__len__ / __contains__ / __iter__", def: "Magic methods that make `len(obj)`, `x in obj` and `for x in obj` work on your own classes." },
      ],
    },
  ],
  boss: {
    id: "w4boss",
    name: "The Mirror Shapeshifter",
    title: "The Mirror Shapeshifter blocks the exit",
    emoji: "🪞",
    xp: 360,
    story: py`A creature of living mirrors copies every move you make. Only code that works with **many forms** can confuse it. Build the caves' market checkout: money that adds up, a basket that acts like a container, and payments that each work their own way.`,
    starter: py`# Stage 1: Money


# Stage 2: Basket


# Stage 3: Payment classes and checkout
`,
    stages: [
      {
        title: "Money that adds up",
        task: py`Create a class \`Money(amount, currency="GBP")\`:
- \`__add__\` returns a new Money with the amounts added. If the currencies differ, **raise ValueError**.
- \`__eq__\`: equal if amount and currency match.
- \`__str__\` returns the amount with 2 decimal places and the currency, e.g. \`"12.50 GBP"\`.`,
        hints: [
          "In `__add__`: `if self.currency != other.currency: raise ValueError(\"Different currencies\")`.",
          "Two decimal places: `f\"{self.amount:.2f} {self.currency}\"`.",
        ],
        tests: py`@test("Stage 1: Money adds up")
def m1a(k):
    M = k.cls("Money")
    t = k.make(M, 10) + k.make(M, 2.5)
    k.ok(isinstance(t, M), "Money + Money should give a Money.")
    k.eq(str(t), "12.50 GBP", "str(Money(10) + Money(2.5))")

@test("Stage 1: equality and currencies")
def m1b(k):
    M = k.cls("Money")
    k.eq(k.make(M, 5, "EUR") == k.make(M, 5, "EUR"), True, "Money(5, 'EUR') == Money(5, 'EUR')")
    k.eq(k.make(M, 5, "EUR") == k.make(M, 5), False, "Money(5, 'EUR') == Money(5)")
    k.raises(ValueError, lambda: k.make(M, 1, "EUR") + k.make(M, 1, "GBP"))`,
      },
      {
        title: "A basket that acts like a list",
        task: py`Create a class \`Basket\`:
- \`add(name, price)\` adds an item, where \`price\` is a \`Money\`.
- \`__len__\` returns the number of items.
- \`total()\` returns the sum of all the prices as a \`Money\` (an empty basket gives \`Money(0)\`). Use your \`+\`!`,
        hints: [
          "Store items as a list of `(name, price)` tuples.",
          "In `total`, start with `result = Money(0)` and do `result = result + price` for each item.",
        ],
        tests: py`@test("Stage 2: the basket counts and totals its items")
def m2a(k):
    M = k.cls("Money")
    b = k.make(k.cls("Basket"))
    k.eq(len(b), 0, "len of an empty basket")
    k.eq(str(k.call(b.total)), "0.00 GBP", "the total of an empty basket")
    b.add("apple", k.make(M, 0.5)); b.add("cheese", k.make(M, 3.25))
    k.eq(len(b), 2, "len after adding 2 items")
    k.eq(str(k.call(b.total)), "3.75 GBP", "the basket total")`,
      },
      {
        title: "Shatter the mirror",
        task: py`Create a payment family:
- \`Payment\` with a method \`pay(money)\` that raises \`NotImplementedError\`.
- \`CardPayment(Payment)\`: \`pay(money)\` returns \`"Paid 3.75 GBP by card"\`.
- \`CashPayment(Payment)\`: \`pay(money)\` returns \`"Paid 3.75 GBP in cash"\`.

Then write \`checkout(basket, payment)\` that returns \`payment.pay(basket.total())\`. It must work with **any** payment type.`,
        hints: [
          "`def pay(self, money): raise NotImplementedError` in the parent.",
          "Each subclass returns its own f-string using `{money}`, which calls your `__str__`.",
        ],
        tests: py`@test("Stage 3: the base Payment can't pay")
def m3a(k):
    p = k.make(k.cls("Payment"))
    k.raises(NotImplementedError, p.pay, k.make(k.cls("Money"), 1))

@test("Stage 3: card and cash each pay in their own way")
def m3b(k):
    M = k.cls("Money")
    k.eq(k.call(k.make(k.cls("CardPayment")).pay, k.make(M, 3.75)), "Paid 3.75 GBP by card", "CardPayment pay()")
    k.eq(k.call(k.make(k.cls("CashPayment")).pay, k.make(M, 1)), "Paid 1.00 GBP in cash", "CashPayment pay()")
    for n in ("CardPayment", "CashPayment"):
        k.ok(issubclass(k.cls(n), k.cls("Payment")), f"{n} should inherit from Payment.")

@test("Stage 3: checkout works with any payment")
def m3c(k):
    M = k.cls("Money")
    b = k.make(k.cls("Basket"))
    b.add("map", k.make(M, 2))
    k.eq(k.call(k.func("checkout"), b, k.make(k.cls("CardPayment"))), "Paid 2.00 GBP by card", "checkout with a card")
    class Gems(k.cls("Payment")):
        def pay(self, money):
            return "gems!"
    k.eq(k.call(k.func("checkout"), b, Gems()), "gems!", "checkout with a brand-new payment type")`,
      },
    ],
    solutions: [],
    outro: py`The mirrors crack into a thousand glittering pieces, and every piece shows a different shape. Mirra claps: "One call, many forms: **polymorphism**! And magic methods to make your objects feel at home in Python." A tall tower rises in the distance...`,
  },
};

const MONEY = py`class Money:
    """An amount of money in one currency."""

    def __init__(self, amount, currency="GBP"):
        self.amount = amount
        self.currency = currency

    def __add__(self, other):
        if self.currency != other.currency:
            raise ValueError("Can't add different currencies")
        return Money(self.amount + other.amount, self.currency)

    def __eq__(self, other):
        return (isinstance(other, Money) and self.amount == other.amount
                and self.currency == other.currency)

    def __str__(self):
        return f"{self.amount:.2f} {self.currency}"`;
const BASKET = py`class Basket:
    """A shopping basket of priced items."""

    def __init__(self):
        self._items = []

    def add(self, name, price):
        self._items.append((name, price))

    def __len__(self):
        return len(self._items)

    def total(self):
        result = Money(0)
        for _, price in self._items:
            result = result + price
        return result`;
const PAY = py`class Payment:
    """A way to pay. Subclasses decide how."""

    def pay(self, money):
        raise NotImplementedError


class CardPayment(Payment):
    """Pay by card."""

    def pay(self, money):
        return f"Paid {money} by card"


class CashPayment(Payment):
    """Pay with cash."""

    def pay(self, money):
        return f"Paid {money} in cash"


def checkout(basket, payment):
    return payment.pay(basket.total())`;
world.boss.solutions = [MONEY + "\n", `${MONEY}\n\n\n${BASKET}\n`, `${MONEY}\n\n\n${BASKET}\n\n\n${PAY}\n`];

export default world;
