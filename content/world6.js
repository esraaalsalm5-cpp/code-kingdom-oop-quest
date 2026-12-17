// World 6: Realm of Bonds (composition, aggregation, association, reading UML)
const py = String.raw;

const world = {
  id: "w6",
  name: "Realm of Bonds",
  topic: "Object Relationships",
  emoji: "🔗",
  color: "#ffd23f",
  npc: { emoji: "🧚", name: "Weaver Lyra" },
  intro: py`In the **Realm of Bonds**, glowing threads link objects together. A ship *has* an engine, a guild *has* members, a teacher *knows* students. Weaver Lyra will teach you how objects work **together**, and how to read the UML diagrams that map those bonds.`,
  quests: [
    {
      id: "w6q1",
      title: "The Sky Ship's Heart",
      xp: 170,
      story: py`"A sky ship can't fly without its engine, and an engine built for one ship belongs to that ship alone. When the ship is scrapped, so is its engine. That's **composition**: a strong *has-a* bond."`,
      lesson: py`**Composition**: an object is **made of** other objects that it creates and owns. The parts don't make sense on their own and live only as long as the whole.

\`\`\`
class Heart:
    def beat(self):
        return "thump"

class Body:
    def __init__(self):
        self.heart = Heart()       # Body CREATES its own Heart

    def check(self):
        return self.heart.beat()   # and DELEGATES work to it
\`\`\`

- "is-a" -> inheritance (a Dragon *is a* Creature)
- "has-a" -> composition (a Body *has a* Heart)

> In UML, composition is a line with a **filled diamond** at the owner's end.`,
      uml: {
        classes: [
          { name: "Ship", x: 0, y: 0, attrs: ["+ name: str", "+ engine: Engine"], methods: ["+ launch(): str"] },
          { name: "Engine", x: 260, y: 0, attrs: ["+ power: int", "+ running: bool"], methods: ["+ start(): str"] },
        ],
        links: [{ from: "Engine", to: "Ship", kind: "compose", label: "1" }],
      },
      example: py`class Battery:
    """A phone battery."""

    def __init__(self):
        self.charge = 100


class Phone:
    """A phone that owns its battery."""

    def __init__(self, model):
        self.model = model
        self.battery = Battery()

    def status(self):
        return f"{self.model}: {self.battery.charge}%"


print(Phone("Pyfone").status())`,
      task: py`1. Create a class \`Engine(power)\` with \`running = False\` and a method \`start()\` that sets \`running\` to True and returns \`"Engine roars with 500 power!"\`.
2. Create a class \`Ship(name, power)\` that **creates its own** \`Engine(power)\` in \`__init__\` and stores it as \`self.engine\`.
3. \`Ship.launch()\` starts the engine and returns \`"Aurora launches! Engine roars with 500 power!"\`.`,
      starter: py`class Engine:
    """A sky ship engine."""


class Ship:
    """A sky ship with its own engine."""
`,
      solution: py`class Engine:
    """A sky ship engine."""

    def __init__(self, power):
        self.power = power
        self.running = False

    def start(self):
        self.running = True
        return f"Engine roars with {self.power} power!"


class Ship:
    """A sky ship with its own engine."""

    def __init__(self, name, power):
        self.name = name
        self.engine = Engine(power)

    def launch(self):
        return f"{self.name} launches! {self.engine.start()}"


print(Ship("Aurora", 500).launch())`,
      tests: py`@test("Engine starts")
def t1(k):
    e = k.make(k.cls("Engine"), 80)
    k.eq(getattr(e, "running", None), False, "running for a new engine")
    k.eq(k.call(e.start), "Engine roars with 80 power!", "start()")
    k.eq(e.running, True, "running after start()")

@test("A Ship creates and owns its own Engine")
def t2(k):
    s = k.make(k.cls("Ship"), "Aurora", 500)
    k.ok(isinstance(getattr(s, "engine", None), k.cls("Engine")), "Ship should create self.engine = Engine(power).")
    k.eq(s.engine.power, 500, "ship.engine.power")

@test("launch() delegates to the engine")
def t3(k):
    s = k.make(k.cls("Ship"), "Aurora", 500)
    k.eq(k.call(s.launch), "Aurora launches! Engine roars with 500 power!", "launch()")
    k.eq(s.engine.running, True, "the engine's running after launch")

@test("Each ship has its own engine", hidden=True)
def t4(k):
    S = k.cls("Ship")
    a, b = k.make(S, "A", 1), k.make(S, "B", 2)
    k.ok(a.engine is not b.engine, "Every ship needs its own Engine object.")`,
      hints: [
        "Engine's `__init__` stores `power` and sets `self.running = False`.",
        "Ship's `__init__` does `self.engine = Engine(power)`: the ship makes its own engine.",
        "`launch` returns `f\"{self.name} launches! {self.engine.start()}\"`.",
      ],
      quiz: {
        q: "Which describes composition?",
        options: ["An object creates and owns its parts; they live and die with it", "A class inherits from another class", "Two objects that just know about each other", "An object that has no attributes"],
        answer: 0,
        why: "Composition is a strong has-a bond: the whole creates its parts, and they don't outlive it.",
      },
      codex: [
        { term: "composition", def: "A strong has-a bond: an object creates and owns its parts (`self.engine = Engine()`). UML: filled diamond." },
        { term: "delegation", def: "An object passing work to one of its parts: `self.engine.start()`." },
      ],
    },
    {
      id: "w6q2",
      title: "The Adventurers' Guild",
      xp: 170,
      story: py`"A guild has members, but adventurers exist before they join and keep adventuring if the guild disbands. The guild just **collects** them. That's **aggregation**: a looser has-a."`,
      lesson: py`**Aggregation**: an object **holds references** to other objects that were made elsewhere and can live on without it.

\`\`\`
class Song: ...

class Playlist:
    def __init__(self, name):
        self.name = name
        self.songs = []              # starts empty

    def add(self, song):             # songs come from OUTSIDE
        self.songs.append(song)
\`\`\`

Deleting the playlist doesn't delete the songs: they still exist and may be in other playlists too.

- composition: the whole **creates** its parts
- aggregation: the parts are **passed in** from outside

> In UML, aggregation is a line with a **hollow diamond** at the container's end.`,
      uml: {
        classes: [
          { name: "Guild", x: 0, y: 0, attrs: ["+ name: str", "+ members: list"], methods: ["+ recruit(player): bool", "+ dismiss(player)", "+ total_level(): int"], w: 200 },
          { name: "Player", x: 290, y: 0, attrs: ["+ name: str", "+ level: int"], methods: [] },
        ],
        links: [{ from: "Player", to: "Guild", kind: "aggregate", label: "0..*" }],
      },
      example: py`class Book:
    """A book."""

    def __init__(self, title):
        self.title = title


class Shelf:
    """A shelf that holds books made elsewhere."""

    def __init__(self):
        self.books = []

    def put(self, book):
        self.books.append(book)


novel = Book("Dune")
shelf_a, shelf_b = Shelf(), Shelf()
shelf_a.put(novel)
shelf_b.put(novel)          # the same book can be in two places
print(shelf_a.books[0] is shelf_b.books[0])`,
      task: py`1. \`Player(name, level)\` is given.
2. Create \`Guild(name)\` with an empty \`members\` list and:
   - \`recruit(player)\`: adds the player and returns \`True\`, unless they're already a member (then return \`False\`).
   - \`dismiss(player)\`: removes the player if they're a member.
   - \`total_level()\`: the sum of all members' levels.`,
      starter: py`class Player:
    """An adventurer."""

    def __init__(self, name, level):
        self.name = name
        self.level = level


class Guild:
    """A guild that gathers players."""

    def __init__(self, name):
        self.name = name
`,
      solution: py`class Player:
    """An adventurer."""

    def __init__(self, name, level):
        self.name = name
        self.level = level


class Guild:
    """A guild that gathers players."""

    def __init__(self, name):
        self.name = name
        self.members = []

    def recruit(self, player):
        if player in self.members:
            return False
        self.members.append(player)
        return True

    def dismiss(self, player):
        if player in self.members:
            self.members.remove(player)

    def total_level(self):
        return sum(p.level for p in self.members)


ada = Player("Ada", 5)
guild = Guild("Night Owls")
guild.recruit(ada)
print(guild.total_level())`,
      tests: py`@test("A new guild has no members")
def t1(k):
    k.eq(getattr(k.make(k.cls("Guild"), "G"), "members", None), [], "members of a new guild")

@test("recruit() adds players from outside, once each")
def t2(k):
    P, G = k.cls("Player"), k.cls("Guild")
    ada = k.make(P, "Ada", 5)
    g = k.make(G, "Owls")
    k.eq(k.call(g.recruit, ada), True, "recruiting Ada")
    k.eq(k.call(g.recruit, ada), False, "recruiting Ada again")
    k.ok(len(g.members) == 1 and g.members[0] is ada, "members should hold the same Player object you passed in.")

@test("A player can be in two guilds, and outlives them")
def t3(k):
    P, G = k.cls("Player"), k.cls("Guild")
    ada = k.make(P, "Ada", 5)
    a, b = k.make(G, "A"), k.make(G, "B")
    a.recruit(ada); b.recruit(ada)
    k.ok(a.members[0] is b.members[0], "Both guilds should hold the same Ada.")
    del a
    k.eq(ada.level, 5, "Ada's level after a guild is gone")

@test("dismiss() and total_level()")
def t4(k):
    P, G = k.cls("Player"), k.cls("Guild")
    g = k.make(G, "Owls")
    x, y, z = k.make(P, "x", 3), k.make(P, "y", 4), k.make(P, "z", 10)
    for p in (x, y, z):
        g.recruit(p)
    k.call(g.dismiss, y)
    k.eq(k.call(g.total_level), 13, "total_level after dismissing y")
    k.call(g.dismiss, y)

@test("Each guild has its own members list", hidden=True)
def t5(k):
    G, P = k.cls("Guild"), k.cls("Player")
    a, b = k.make(G, "A"), k.make(G, "B")
    a.recruit(k.make(P, "p", 1))
    k.eq(len(b.members), 0, "members of the other guild")`,
      hints: [
        "In `Guild.__init__`, start `self.members = []`.",
        "`recruit`: `if player in self.members: return False`, otherwise append and `return True`.",
        "`dismiss` removes only if present; `total_level` is `sum(p.level for p in self.members)`.",
      ],
      quiz: {
        q: "A Guild stores Player objects that were created outside it. Which relationship is this?",
        options: ["Aggregation", "Composition", "Inheritance", "Polymorphism"],
        answer: 0,
        why: "The guild collects players that exist independently: a loose has-a, called aggregation.",
      },
      codex: [
        { term: "aggregation", def: "A loose has-a bond: an object holds references to objects made elsewhere, which can outlive it. UML: hollow diamond." },
      ],
    },
    {
      id: "w6q3",
      title: "Mentors and Apprentices",
      xp: 180,
      story: py`"In the academy, each apprentice chooses a mentor, and a mentor keeps track of their apprentices. Neither owns the other; they simply **know** each other. Keep both sides of the thread in sync!"`,
      lesson: py`**Association**: two objects that **use or know about** each other, with no ownership. Often it's **two-way** (bidirectional), so both sides must be updated together.

\`\`\`
class Doctor:
    def __init__(self, name):
        self.name = name
        self.patients = []

class Patient:
    def __init__(self, name):
        self.name = name
        self.doctor = None

    def register_with(self, doctor):
        if self.doctor is not None:
            self.doctor.patients.remove(self)   # leave the old doctor
        self.doctor = doctor
        doctor.patients.append(self)            # update BOTH sides
\`\`\`

Keeping the link-making code in **one method** means the two sides can never disagree.

> In UML, association is a plain line, often with an arrow and numbers showing how many objects take part (e.g. \`1\` and \`0..*\`).`,
      uml: {
        classes: [
          { name: "Mentor", x: 0, y: 0, attrs: ["+ name: str", "+ apprentices: list"], methods: [] },
          { name: "Apprentice", x: 290, y: 0, attrs: ["+ name: str", "+ mentor: Mentor"], methods: ["+ choose_mentor(m)", "+ leave_mentor()"], w: 190 },
        ],
        links: [{ from: "Apprentice", to: "Mentor", kind: "assoc", label: "0..* : 0..1" }],
      },
      example: py`class Driver:
    """A driver who may have a car."""

    def __init__(self, name):
        self.name = name
        self.car = None


class Car:
    """A car that may have a driver."""

    def __init__(self, plate):
        self.plate = plate
        self.driver = None

    def assign(self, driver):
        self.driver = driver
        driver.car = self


c, d = Car("PY-123"), Driver("Lin")
c.assign(d)
print(d.car.plate, c.driver.name)`,
      task: py`1. Create \`Mentor(name)\` with an empty \`apprentices\` list.
2. Create \`Apprentice(name)\` with \`mentor = None\` and:
   - \`choose_mentor(mentor)\`: links both ways. If the apprentice already had a mentor, first remove them from the old mentor's list.
   - \`leave_mentor()\`: removes the link on both sides (\`mentor\` becomes \`None\`).`,
      starter: py`class Mentor:
    """A wise teacher at the academy."""


class Apprentice:
    """A student who learns from a mentor."""
`,
      solution: py`class Mentor:
    """A wise teacher at the academy."""

    def __init__(self, name):
        self.name = name
        self.apprentices = []


class Apprentice:
    """A student who learns from a mentor."""

    def __init__(self, name):
        self.name = name
        self.mentor = None

    def choose_mentor(self, mentor):
        self.leave_mentor()
        self.mentor = mentor
        mentor.apprentices.append(self)

    def leave_mentor(self):
        if self.mentor is not None:
            self.mentor.apprentices.remove(self)
            self.mentor = None


lyra = Mentor("Lyra")
pip = Apprentice("Pip")
pip.choose_mentor(lyra)
print(pip.mentor.name, [a.name for a in lyra.apprentices])`,
      tests: py`@test("New mentors and apprentices start unlinked")
def t1(k):
    k.eq(getattr(k.make(k.cls("Mentor"), "Lyra"), "apprentices", None), [], "a new mentor's apprentices")
    k.eq(getattr(k.make(k.cls("Apprentice"), "Pip"), "mentor", "missing"), None, "a new apprentice's mentor")

@test("choose_mentor() links both sides")
def t2(k):
    m = k.make(k.cls("Mentor"), "Lyra")
    a = k.make(k.cls("Apprentice"), "Pip")
    k.call(a.choose_mentor, m)
    k.ok(a.mentor is m, "apprentice.mentor should be the mentor.")
    k.ok(m.apprentices == [a], "mentor.apprentices should contain the apprentice.")

@test("Switching mentors removes the old link")
def t3(k):
    M, A = k.cls("Mentor"), k.cls("Apprentice")
    old, new = k.make(M, "Old"), k.make(M, "New")
    a = k.make(A, "Pip")
    a.choose_mentor(old)
    k.call(a.choose_mentor, new)
    k.eq(len(old.apprentices), 0, "the old mentor's apprentice count")
    k.ok(a.mentor is new and new.apprentices == [a], "Pip should now be linked to the new mentor only.")

@test("leave_mentor() unlinks both sides")
def t4(k):
    m = k.make(k.cls("Mentor"), "Lyra")
    a = k.make(k.cls("Apprentice"), "Pip")
    a.choose_mentor(m)
    k.call(a.leave_mentor)
    k.ok(a.mentor is None and m.apprentices == [], "Both sides should be cleared.")
    k.call(a.leave_mentor)

@test("One mentor, many apprentices", hidden=True)
def t5(k):
    m = k.make(k.cls("Mentor"), "Lyra")
    A = k.cls("Apprentice")
    team = [k.make(A, str(i)) for i in range(3)]
    for x in team:
        x.choose_mentor(m)
    k.eq(len(m.apprentices), 3, "the mentor's apprentice count")`,
      hints: [
        "Mentor starts `self.apprentices = []`; Apprentice starts `self.mentor = None`.",
        "Write `leave_mentor` first: if there is a mentor, remove `self` from `self.mentor.apprentices`, then set `self.mentor = None`.",
        "`choose_mentor` can call `self.leave_mentor()` first, then set `self.mentor` and append `self` to the new mentor's list.",
      ],
      quiz: {
        q: "In a two-way association, why put all the link-changing code in one method?",
        options: ["So both sides are always updated together and can't disagree", "Because Python only allows one method per class", "To make the objects private", "It makes the objects immutable"],
        answer: 0,
        why: "If each side were updated separately, one could be forgotten. One method keeps the bond consistent.",
      },
      codex: [
        { term: "association", def: "Two objects that know or use each other, with no ownership. Two-way links must be kept in sync." },
        { term: "multiplicity", def: "UML numbers on a link saying how many objects take part, e.g. `1`, `0..1`, `0..*`." },
      ],
    },
    {
      id: "w6q4",
      title: "Reading the Weaver's Map",
      xp: 190,
      story: py`"This is the map of the Grand Library, drawn as a **UML class diagram**. Read it carefully, and build exactly what it shows."`,
      lesson: py`A **UML class diagram** is a map of classes and their bonds. Each box has three parts:

1. the **class name**
2. the **attributes** (\`+\` public, \`-\` private)
3. the **methods**, with parameters and return types

The lines between boxes show relationships:
- **hollow triangle** arrow: inheritance (is-a)
- **filled diamond**: composition (owns and creates its parts)
- **hollow diamond**: aggregation (collects parts made elsewhere)
- **plain line/arrow**: association (knows about)

The diagram below says: a **Library** *creates* its own Shelves (composition), and each **Shelf** *holds* Books made elsewhere (aggregation).`,
      uml: {
        classes: [
          { name: "Library", x: 0, y: 0, attrs: ["+ name: str", "+ shelves: list"], methods: ["+ __init__(name, shelf_count)", "+ shelve(book, index)", "+ total_books(): int", "+ find(title): Book"], w: 220 },
          { name: "Shelf", x: 300, y: 0, attrs: ["+ books: list"], methods: ["+ add(book)", "+ __len__(): int"], w: 150 },
          { name: "Book", x: 530, y: 0, attrs: ["+ title: str", "+ author: str"], methods: [], w: 140 },
        ],
        links: [{ from: "Shelf", to: "Library", kind: "compose", label: "1..*" }, { from: "Book", to: "Shelf", kind: "aggregate", label: "0..*" }],
      },
      example: py`# A tiny diagram: Garden (filled diamond) -- Bed (hollow diamond) -- Plant
class Plant:
    def __init__(self, kind):
        self.kind = kind


class Bed:
    def __init__(self):
        self.plants = []


class Garden:
    def __init__(self, beds):
        self.beds = [Bed() for _ in range(beds)]   # composition


g = Garden(2)
g.beds[0].plants.append(Plant("rose"))            # aggregation
print(len(g.beds), g.beds[0].plants[0].kind)`,
      task: py`Build the three classes from the diagram:
- \`Book(title, author)\`.
- \`Shelf()\` with a \`books\` list, \`add(book)\` and \`__len__\`.
- \`Library(name, shelf_count)\` that **creates** \`shelf_count\` new Shelf objects in \`self.shelves\`, plus:
  - \`shelve(book, index)\`: puts the book on the shelf at that index;
  - \`total_books()\`: the number of books across all shelves;
  - \`find(title)\`: returns the Book with that title, or \`None\`.`,
      starter: py`class Book:
    """A book in the library."""


class Shelf:
    """A shelf that holds books."""


class Library:
    """A library that owns its shelves."""
`,
      solution: py`class Book:
    """A book in the library."""

    def __init__(self, title, author):
        self.title = title
        self.author = author


class Shelf:
    """A shelf that holds books."""

    def __init__(self):
        self.books = []

    def add(self, book):
        self.books.append(book)

    def __len__(self):
        return len(self.books)


class Library:
    """A library that owns its shelves."""

    def __init__(self, name, shelf_count):
        self.name = name
        self.shelves = [Shelf() for _ in range(shelf_count)]

    def shelve(self, book, index):
        self.shelves[index].add(book)

    def total_books(self):
        return sum(len(shelf) for shelf in self.shelves)

    def find(self, title):
        for shelf in self.shelves:
            for book in shelf.books:
                if book.title == title:
                    return book
        return None


lib = Library("Grand Library", 3)
lib.shelve(Book("Dune", "Herbert"), 1)
print(lib.total_books(), lib.find("Dune").author)`,
      tests: py`@test("Library creates its own shelves (composition)")
def t1(k):
    lib = k.make(k.cls("Library"), "Grand", 3)
    sh = getattr(lib, "shelves", None)
    k.ok(isinstance(sh, list) and len(sh) == 3, "Library('Grand', 3) should create a list of 3 shelves.")
    k.ok(all(isinstance(s, k.cls("Shelf")) for s in sh), "Each shelf should be a Shelf object.")
    k.ok(sh[0] is not sh[1], "Each shelf should be a separate Shelf.")

@test("Shelves hold books and know their length")
def t2(k):
    s = k.make(k.cls("Shelf"))
    b = k.make(k.cls("Book"), "Dune", "Herbert")
    k.call(s.add, b)
    k.ok(s.books == [b], "shelf.books should hold the book object.")
    k.eq(len(s), 1, "len(shelf)")

@test("shelve() and total_books()")
def t3(k):
    B = k.cls("Book")
    lib = k.make(k.cls("Library"), "Grand", 2)
    k.call(lib.shelve, k.make(B, "A", "x"), 0)
    k.call(lib.shelve, k.make(B, "B", "y"), 1)
    k.call(lib.shelve, k.make(B, "C", "z"), 1)
    k.eq(k.call(lib.total_books), 3, "total_books()")
    k.eq(len(lib.shelves[1]), 2, "the number of books on shelf 1")

@test("find() searches every shelf")
def t4(k):
    B = k.cls("Book")
    lib = k.make(k.cls("Library"), "Grand", 3)
    dune = k.make(B, "Dune", "Herbert")
    lib.shelve(dune, 2)
    k.ok(k.call(lib.find, "Dune") is dune, "find('Dune') should return that Book object.")
    k.eq(k.call(lib.find, "Missing"), None, "find('Missing')")

@test("The same book object can sit in two libraries (aggregation)", hidden=True)
def t5(k):
    L, B = k.cls("Library"), k.cls("Book")
    b = k.make(B, "Shared", "x")
    a, c = k.make(L, "a", 1), k.make(L, "c", 1)
    a.shelve(b, 0); c.shelve(b, 0)
    k.ok(a.find("Shared") is c.find("Shared"), "Both libraries should hold the same Book object.")`,
      hints: [
        "Library creates its shelves with a list comprehension: `self.shelves = [Shelf() for _ in range(shelf_count)]`.",
        "`shelve` delegates: `self.shelves[index].add(book)`. `total_books` sums `len(shelf)` for each shelf.",
        "`find` loops over every shelf and every book on it, returning the book whose `title` matches, and `None` after the loops.",
      ],
      quiz: {
        q: "In a UML class diagram, what does a filled (solid) diamond mean?",
        options: ["Composition: the class at the diamond creates and owns the other", "Inheritance", "Aggregation", "A private attribute"],
        answer: 0,
        why: "Filled diamond = composition (strong ownership). Hollow diamond = aggregation. Hollow triangle = inheritance.",
      },
      codex: [
        { term: "UML class diagram", def: "Boxes for classes (name, attributes, methods) joined by lines for relationships: triangle = inheritance, filled diamond = composition, hollow diamond = aggregation, plain line = association." },
      ],
    },
  ],
  boss: {
    id: "w6boss",
    name: "The Tangled Spider",
    title: "The Tangled Spider knots every thread",
    emoji: "🕷️",
    xp: 400,
    story: py`A giant spider has tangled the realm's threads. Untie them by building an adventuring party where every bond is the right kind: items **collected** in inventories, inventories **owned** by heroes, heroes **gathered** in a party.`,
    starter: py`# Stage 1: Item and Inventory


# Stage 2: Hero


# Stage 3: Party
`,
    stages: [
      {
        title: "Untangle the inventory",
        task: py`- \`Item(name, weight)\`.
- \`Inventory(capacity)\` with an \`items\` list:
  - \`total_weight()\` returns the sum of the item weights;
  - \`add(item)\` adds it and returns \`True\` only if the new total would be **no more than** \`capacity\`; otherwise it returns \`False\` and adds nothing.`,
        hints: ["Check `self.total_weight() + item.weight <= self.capacity` before appending."],
        tests: py`@test("Stage 1: inventories respect their capacity")
def i1a(k):
    I = k.cls("Item")
    inv = k.make(k.cls("Inventory"), 10)
    k.eq(k.call(inv.add, k.make(I, "rope", 4)), True, "adding 4kg to an empty 10kg bag")
    k.eq(k.call(inv.add, k.make(I, "anvil", 7)), False, "adding 7kg more")
    k.eq(k.call(inv.add, k.make(I, "axe", 6)), True, "adding exactly up to capacity")
    k.eq(k.call(inv.total_weight), 10, "total_weight()")
    k.eq([i.name for i in inv.items], ["rope", "axe"], "the item names")`,
      },
      {
        title: "Heroes own their packs",
        task: py`Create \`Hero(name, capacity=20)\` that **creates its own** \`Inventory(capacity)\` as \`self.inventory\` (composition), with:
- \`pick_up(item)\` that delegates to the inventory and returns its result;
- \`load()\` that returns the inventory's total weight.`,
        hints: ["`self.inventory = Inventory(capacity)` in `__init__`; `pick_up` returns `self.inventory.add(item)`."],
        tests: py`@test("Stage 2: each hero owns an inventory")
def i2a(k):
    H = k.cls("Hero")
    a, b = k.make(H, "Ada"), k.make(H, "Bo", 5)
    k.ok(isinstance(a.inventory, k.cls("Inventory")), "hero.inventory should be an Inventory.")
    k.ok(a.inventory is not b.inventory, "Each hero needs their own Inventory.")
    k.eq((a.inventory.capacity, b.inventory.capacity), (20, 5), "the capacities")

@test("Stage 2: heroes pick up items through their inventory")
def i2b(k):
    I = k.cls("Item")
    h = k.make(k.cls("Hero"), "Bo", 5)
    k.eq(k.call(h.pick_up, k.make(I, "map", 1)), True, "picking up a map")
    k.eq(k.call(h.pick_up, k.make(I, "boulder", 50)), False, "picking up a boulder")
    k.eq(k.call(h.load), 1, "load()")`,
      },
      {
        title: "Cut the last thread",
        task: py`Create \`Party(name)\` that **gathers** heroes made elsewhere (aggregation):
- \`add(hero)\` adds a hero (ignore one who's already in);
- \`heaviest()\` returns the hero carrying the most weight (\`None\` for an empty party);
- \`all_items()\` returns the names of every item carried by every hero, in party order.`,
        hints: [
          "`max(self.heroes, key=lambda h: h.load())` finds the heaviest; check for an empty list first.",
          "Loop over heroes, then over `hero.inventory.items`, collecting `item.name`.",
        ],
        tests: py`@test("Stage 3: parties gather existing heroes")
def i3a(k):
    H, P = k.cls("Hero"), k.cls("Party")
    ada = k.make(H, "Ada")
    p = k.make(P, "Owls")
    k.call(p.add, ada); k.call(p.add, ada)
    k.eq(len(p.heroes), 1, "the number of heroes after adding Ada twice")
    k.ok(p.heroes[0] is ada, "The party should hold the same Hero object.")
    k.eq(k.call(k.make(P, "Empty").heaviest), None, "heaviest() of an empty party")

@test("Stage 3: heaviest() and all_items()")
def i3b(k):
    H, P, I = k.cls("Hero"), k.cls("Party"), k.cls("Item")
    a, b = k.make(H, "Ada"), k.make(H, "Bo")
    a.pick_up(k.make(I, "map", 1)); b.pick_up(k.make(I, "axe", 6)); b.pick_up(k.make(I, "rope", 3))
    p = k.make(P, "Owls")
    p.add(a); p.add(b)
    k.ok(k.call(p.heaviest) is b, "Bo carries the most, so heaviest() should return Bo.")
    k.eq(k.call(p.all_items), ["map", "axe", "rope"], "all_items()")`,
      },
    ],
    solutions: [],
    outro: py`Thread by thread, the web comes apart and the spider scuttles away. Weaver Lyra smiles: "Composition, aggregation, association: you know how objects **work together**." One place remains: the great Academy of Pythonia, where everything you've learned will be tested...`,
  },
};

const INV = py`class Item:
    """Something a hero can carry."""

    def __init__(self, name, weight):
        self.name = name
        self.weight = weight


class Inventory:
    """A bag with a weight limit."""

    def __init__(self, capacity):
        self.capacity = capacity
        self.items = []

    def total_weight(self):
        return sum(item.weight for item in self.items)

    def add(self, item):
        if self.total_weight() + item.weight > self.capacity:
            return False
        self.items.append(item)
        return True`;
const HERO = py`class Hero:
    """A hero who owns an inventory."""

    def __init__(self, name, capacity=20):
        self.name = name
        self.inventory = Inventory(capacity)

    def pick_up(self, item):
        return self.inventory.add(item)

    def load(self):
        return self.inventory.total_weight()`;
const PARTY = py`class Party:
    """A party that gathers heroes."""

    def __init__(self, name):
        self.name = name
        self.heroes = []

    def add(self, hero):
        if hero not in self.heroes:
            self.heroes.append(hero)

    def heaviest(self):
        if not self.heroes:
            return None
        return max(self.heroes, key=lambda hero: hero.load())

    def all_items(self):
        return [item.name for hero in self.heroes for item in hero.inventory.items]`;
world.boss.solutions = [`${INV}\n`, `${INV}\n\n\n${HERO}\n`, `${INV}\n\n\n${HERO}\n\n\n${PARTY}\n`];

export default world;
