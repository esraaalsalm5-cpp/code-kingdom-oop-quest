// World 1: Village of Classes (classes, objects, __init__, methods, state)
const py = String.raw;

const world = {
  id: "w1",
  name: "Village of Classes",
  topic: "Classes & Objects",
  emoji: "🏘️",
  color: "#3bceac",
  npc: { emoji: "🧓", name: "Elder Bram" },
  intro: py`The quiet village of **Classhaven** has lost its blueprints. Without them, nobody can build villagers, farms or lanterns. Elder Bram needs someone who can write **classes**: the blueprints that every **object** is made from.`,
  quests: [
    {
      id: "w1q1",
      title: "The Lost Blueprint",
      xp: 100,
      story: py`"Ah, a new face! Our blueprints blew away in the storm. A **class** is a blueprint; an **object** is a real thing built from it. Can you make us a blueprint for villagers, and build two of them?"`,
      lesson: py`A **class** describes a kind of thing. An **object** (also called an *instance*) is one real thing made from that class.

- Write \`class Name:\` to make a class. Class names use **PascalCase** (each word starts with a capital).
- Put a **docstring** under it to say what it represents.
- Create an object by *calling* the class like a function: \`thing = Name()\`.

Each call builds a **new, separate** object, even from the same class.

> \`type(obj)\` tells you which class an object was built from, and \`isinstance(obj, Name)\` checks it.`,
      example: py`class Cat:
    """A small, fluffy animal."""
    pass


tom = Cat()
luna = Cat()
print(type(tom))
print(isinstance(luna, Cat))
print(tom is luna)  # False: two different objects`,
      task: py`1. Create a class called \`Villager\` with a docstring and \`pass\`.
2. Create **two** Villager objects and store them in variables called \`bob\` and \`ann\`.
3. Print \`isinstance(bob, Villager)\`.`,
      starter: py`# Write your Villager class here


# Create bob and ann here


# Print whether bob is a Villager
`,
      solution: py`class Villager:
    """A person who lives in the village."""
    pass


bob = Villager()
ann = Villager()
print(isinstance(bob, Villager))`,
      tests: py`@test("There is a class called Villager")
def t1(k):
    k.cls("Villager")

@test("bob and ann are both Villager objects")
def t2(k):
    V = k.cls("Villager")
    k.ok(isinstance(k.var("bob"), V), "bob should be made with Villager().")
    k.ok(isinstance(k.var("ann"), V), "ann should be made with Villager().")

@test("bob and ann are two different objects")
def t3(k):
    k.ok(k.var("bob") is not k.var("ann"), "Call Villager() twice: once for bob and once for ann.")

@test("The program prints True", hidden=True)
def t4(k):
    k.out_has("True")`,
      hints: [
        "A class starts with the keyword `class`, then the name, then a colon: `class Villager:`",
        "The body of the class must be indented. A docstring in triple quotes, then `pass`, is enough.",
        "Make objects by calling the class: `bob = Villager()`. Then `print(isinstance(bob, Villager))`.",
      ],
      quiz: {
        q: "What is the difference between a class and an object?",
        options: ["A class is a blueprint; an object is a thing built from it", "They are the same thing", "An object is a blueprint; a class is built from it", "A class is a kind of variable that holds numbers"],
        answer: 0,
        why: "The class describes the *kind* of thing. Each object (instance) is one real thing made from that class.",
      },
      codex: [
        { term: "class", def: "A blueprint that describes a kind of thing. Written `class Name:`. Names use PascalCase." },
        { term: "object / instance", def: "One real thing built from a class, made by calling it: `bob = Villager()`." },
      ],
    },
    {
      id: "w1q2",
      title: "The Builder's Spell",
      xp: 100,
      story: py`"Empty villagers are a bit... empty. Every villager needs a **name** and a **job** from the moment they're built. The builders use a special spell called \`__init__\` for that."`,
      lesson: py`\`__init__\` is a special method that runs **automatically** when an object is created. We use it to give the new object its starting data.

- The first parameter is always \`self\`: the new object being built.
- \`self.name = name\` stores a value **on the object**. This is an *attribute*.
- The other parameters are the values you pass in when creating the object.

\`\`\`
class Knight:
    def __init__(self, name, sword):
        self.name = name
        self.sword = sword
\`\`\`

Then \`k = Knight("Ada", "Excalibur")\` makes a knight, and \`k.name\` is \`"Ada"\`.

> You never call \`__init__\` yourself and you never pass \`self\`: Python does both for you.`,
      uml: { classes: [{ name: "Villager", x: 0, y: 0, attrs: ["+ name: str", "+ job: str"], methods: ["+ __init__(name, job)"] }] },
      example: py`class Pet:
    """A pet with a name and a species."""

    def __init__(self, name, species):
        self.name = name
        self.species = species


rex = Pet("Rex", "dog")
print(rex.name, "is a", rex.species)`,
      task: py`1. Create a class \`Villager\` whose \`__init__\` takes \`name\` and \`job\` and stores them as attributes \`self.name\` and \`self.job\`.
2. Create \`baker = Villager("Mira", "baker")\`.
3. Print the baker's name and job.`,
      starter: py`class Villager:
    """A person who lives in the village."""

    def __init__(self):
        pass


# Create the baker here
`,
      solution: py`class Villager:
    """A person who lives in the village."""

    def __init__(self, name, job):
        self.name = name
        self.job = job


baker = Villager("Mira", "baker")
print(baker.name, baker.job)`,
      tests: py`@test("Villager(name, job) can be created")
def t1(k):
    k.make(k.cls("Villager"), "Tom", "smith")

@test("The object stores name and job as attributes")
def t2(k):
    v = k.make(k.cls("Villager"), "Tom", "smith")
    k.eq(getattr(v, "name", None), "Tom", "v.name")
    k.eq(getattr(v, "job", None), "smith", "v.job")

@test("baker is Mira the baker")
def t3(k):
    b = k.var("baker")
    k.eq(getattr(b, "name", None), "Mira", "baker.name")
    k.eq(getattr(b, "job", None), "baker", "baker.job")

@test("Two villagers keep their own data", hidden=True)
def t4(k):
    V = k.cls("Villager")
    a, b = k.make(V, "A", "x"), k.make(V, "B", "y")
    k.ok(a.name == "A" and b.name == "B", "Each object should store its own name.")

@test("The program prints Mira and baker")
def t5(k):
    k.out_has("Mira", "baker")`,
      hints: [
        "Add the parameters after self: `def __init__(self, name, job):`",
        "Inside `__init__`, save each value on the object: `self.name = name` and the same for job.",
        "Create the object with `baker = Villager(\"Mira\", \"baker\")` and print `baker.name` and `baker.job`.",
      ],
      quiz: {
        q: "When does `__init__` run?",
        options: ["Automatically, every time a new object is created", "Only when you call `obj.__init__()`", "Once, when the class is defined", "When the program ends"],
        answer: 0,
        why: "Python calls `__init__` for you each time you create an object, so every object gets its starting data.",
      },
      codex: [
        { term: "__init__", def: "The *constructor* method. Runs automatically when an object is created and sets its starting attributes." },
        { term: "self", def: "The first parameter of every method: it refers to the object the method is working on." },
        { term: "attribute", def: "A value stored on an object, like `self.name`. Read it with `obj.name`." },
      ],
    },
    {
      id: "w1q3",
      title: "Teaching Tricks",
      xp: 110,
      story: py`"The villagers can't even say hello! Objects can **do** things as well as **know** things. Teach them to greet travellers."`,
      lesson: py`A **method** is a function defined inside a class. It describes something the object can *do*.

- Methods always take \`self\` first, so they can use the object's attributes.
- Call a method with a dot: \`obj.method()\`.
- A method that **returns** a value is more useful than one that only prints, because the caller can use the result.

\`\`\`
class Knight:
    def __init__(self, name):
        self.name = name

    def battle_cry(self):
        return "For Pythonia! I am " + self.name
\`\`\`

> f-strings make text easy: \`f"I am {self.name}"\`.`,
      uml: { classes: [{ name: "Villager", x: 0, y: 0, attrs: ["+ name: str", "+ job: str"], methods: ["+ __init__(name, job)", "+ greet(): str"] }] },
      example: py`class Robot:
    """A friendly robot."""

    def __init__(self, model):
        self.model = model

    def beep(self):
        return f"Beep! I am {self.model}."


r = Robot("RX-8")
print(r.beep())`,
      task: py`Give \`Villager\` a method \`greet()\` that **returns** the text:

\`Hello, I'm Mira the baker!\`

(using the villager's own name and job, of course). Then print \`Villager("Mira", "baker").greet()\`.`,
      starter: py`class Villager:
    """A person who lives in the village."""

    def __init__(self, name, job):
        self.name = name
        self.job = job

    # Add a greet method here


print(Villager("Mira", "baker").greet())
`,
      solution: py`class Villager:
    """A person who lives in the village."""

    def __init__(self, name, job):
        self.name = name
        self.job = job

    def greet(self):
        return f"Hello, I'm {self.name} the {self.job}!"


print(Villager("Mira", "baker").greet())`,
      tests: py`@test("Villager has a greet() method")
def t1(k):
    k.has_method(k.cls("Villager"), "greet")

@test("greet() returns the right text for Mira the baker")
def t2(k):
    v = k.make(k.cls("Villager"), "Mira", "baker")
    k.eq(k.call(v.greet), "Hello, I'm Mira the baker!", "Mira's greeting")

@test("greet() uses the villager's own name and job", hidden=True)
def t3(k):
    v = k.make(k.cls("Villager"), "Olaf", "fisher")
    k.eq(k.call(v.greet), "Hello, I'm Olaf the fisher!", "Olaf's greeting")

@test("greet() returns the text instead of only printing it")
def t4(k):
    v = k.make(k.cls("Villager"), "Mira", "baker")
    printed, result = k.printed(v.greet)
    k.ok(result is not None, "greet() should use return, not just print.")`,
      hints: [
        "Define the method inside the class (indented), with `self` as its only parameter: `def greet(self):`",
        "Build the text from the attributes: `f\"Hello, I'm {self.name} the {self.job}!\"`",
        "Use `return` to send the text back. The print at the bottom will show it.",
      ],
      quiz: {
        q: "Why should `greet()` *return* the text instead of printing it?",
        options: ["So the caller can use the result: print it, store it or test it", "Because methods can't print", "Returning is faster than printing", "Python requires every method to return"],
        answer: 0,
        why: "A returned value can be printed, saved, compared or combined. A printed value is gone once it's on screen.",
      },
      codex: [
        { term: "method", def: "A function inside a class. Takes `self` first and is called with a dot: `obj.greet()`." },
      ],
    },
    {
      id: "w1q4",
      title: "The Farmer's Field",
      xp: 120,
      story: py`"Farmer Gil needs help keeping count. Each farmer plants seeds over the season and harvests them later. An object's attributes can **change** over time: that's its **state**."`,
      lesson: py`An object's attributes are its **state**. Methods can change that state.

- Give an attribute a **starting value** in \`__init__\` even if it isn't a parameter: \`self.coins = 0\`.
- Parameters can have **default values**: \`def __init__(self, name, coins=0):\`.
- Methods update attributes with \`self.coins += amount\`.

\`\`\`
class Bucket:
    def __init__(self, size=10):
        self.size = size
        self.water = 0

    def fill(self, litres):
        self.water += litres

    def empty(self):
        poured = self.water
        self.water = 0
        return poured
\`\`\``,
      uml: { classes: [{ name: "Farmer", x: 0, y: 0, attrs: ["+ name: str", "+ crops: int = 0"], methods: ["+ plant(amount)", "+ harvest(): int"] }] },
      example: py`class PiggyBank:
    """Saves coins until you smash it."""

    def __init__(self, coins=0):
        self.coins = coins

    def add(self, amount):
        self.coins += amount


bank = PiggyBank()
bank.add(5)
bank.add(3)
print(bank.coins)`,
      task: py`Create a class \`Farmer\`:
- \`__init__(self, name, crops=0)\` stores \`name\` and \`crops\`.
- \`plant(amount)\` adds \`amount\` to \`crops\`.
- \`harvest()\` **returns** the number of crops and resets \`crops\` to 0.

Make a farmer called \`gil\`, plant 5 then 7, and print what \`gil.harvest()\` returns (12).`,
      starter: py`class Farmer:
    """A farmer who plants and harvests crops."""

    def __init__(self, name, crops=0):
        pass

    def plant(self, amount):
        pass

    def harvest(self):
        pass


gil = Farmer("Gil")
`,
      solution: py`class Farmer:
    """A farmer who plants and harvests crops."""

    def __init__(self, name, crops=0):
        self.name = name
        self.crops = crops

    def plant(self, amount):
        self.crops += amount

    def harvest(self):
        harvested = self.crops
        self.crops = 0
        return harvested


gil = Farmer("Gil")
gil.plant(5)
gil.plant(7)
print(gil.harvest())`,
      tests: py`@test("A new Farmer starts with 0 crops")
def t1(k):
    f = k.make(k.cls("Farmer"), "Ivy")
    k.eq(getattr(f, "crops", None), 0, "a new farmer's crops")
    k.eq(getattr(f, "name", None), "Ivy", "the farmer's name")

@test("Farmer can start with some crops")
def t2(k):
    f = k.make(k.cls("Farmer"), "Ivy", 4)
    k.eq(f.crops, 4, "crops after Farmer('Ivy', 4)")

@test("plant() adds to crops")
def t3(k):
    f = k.make(k.cls("Farmer"), "Ivy")
    k.call(f.plant, 3)
    k.call(f.plant, 4)
    k.eq(f.crops, 7, "crops after planting 3 and 4")

@test("harvest() returns the crops and resets to 0")
def t4(k):
    f = k.make(k.cls("Farmer"), "Ivy")
    f.plant(9)
    k.eq(k.call(f.harvest), 9, "the value harvest() returns")
    k.eq(f.crops, 0, "crops after harvesting")

@test("Farmers keep separate fields", hidden=True)
def t5(k):
    F = k.cls("Farmer")
    a, b = k.make(F, "A"), k.make(F, "B")
    a.plant(2)
    k.eq(b.crops, 0, "the other farmer's crops")

@test("The program prints 12")
def t6(k):
    k.out_has("12")`,
      hints: [
        "In `__init__`, store both values: `self.name = name` and `self.crops = crops`.",
        "`plant` changes the state: `self.crops += amount`.",
        "In `harvest`, save the current crops in a local variable, set `self.crops = 0`, then return the saved value.",
      ],
      quiz: {
        q: "What does `self.crops += amount` inside a method do?",
        options: ["Adds amount to this object's crops attribute", "Creates a new local variable called crops", "Adds amount to every Farmer's crops", "Nothing until the object is printed"],
        answer: 0,
        why: "`self.crops` is the attribute on *this* object, so only this farmer's crops change.",
      },
      codex: [
        { term: "state", def: "The current values of an object's attributes. Methods can change it, e.g. `self.crops += 5`." },
        { term: "default parameter", def: "A parameter with a value used when the caller leaves it out: `def __init__(self, name, crops=0):`." },
      ],
    },
    {
      id: "w1q5",
      title: "Festival of Lanterns",
      xp: 120,
      story: py`"Tonight is the Festival of Lanterns! We need many lanterns, and each one can be lit or dark. Store your objects in a **list** and loop over them."`,
      lesson: py`Objects can be stored in lists like any other value, and you can loop over them to call their methods.

\`\`\`
class Torch:
    def __init__(self):
        self.burning = False

    def light(self):
        self.burning = True

torches = [Torch(), Torch(), Torch()]
for t in torches:
    t.light()
\`\`\`

Each object keeps its **own** state, so you can count how many are in a certain state:

\`\`\`
count = 0
for t in torches:
    if t.burning:
        count += 1
\`\`\`

> A method can flip a True/False attribute with \`self.on = not self.on\`.`,
      uml: { classes: [{ name: "Lantern", x: 0, y: 0, attrs: ["+ color: str", "+ is_lit: bool = False"], methods: ["+ toggle()"] }] },
      example: py`class Door:
    """A door that can be open or shut."""

    def __init__(self):
        self.is_open = False

    def toggle(self):
        self.is_open = not self.is_open


doors = [Door(), Door()]
doors[0].toggle()
for d in doors:
    print(d.is_open)`,
      task: py`1. Create a class \`Lantern\` with \`__init__(self, color)\` that stores \`color\` and sets \`is_lit\` to \`False\`.
2. Add a method \`toggle()\` that switches \`is_lit\` between True and False.
3. Write a **function** (not a method) \`count_lit(lanterns)\` that returns how many lanterns in the list are lit.
4. Make a list \`lanterns\` of three lanterns ("red", "gold", "blue"), toggle the first two, and print \`count_lit(lanterns)\`.`,
      starter: py`class Lantern:
    """A festival lantern that can be lit or dark."""

    def __init__(self, color):
        pass


def count_lit(lanterns):
    pass


lanterns = []
`,
      solution: py`class Lantern:
    """A festival lantern that can be lit or dark."""

    def __init__(self, color):
        self.color = color
        self.is_lit = False

    def toggle(self):
        self.is_lit = not self.is_lit


def count_lit(lanterns):
    total = 0
    for lantern in lanterns:
        if lantern.is_lit:
            total += 1
    return total


lanterns = [Lantern("red"), Lantern("gold"), Lantern("blue")]
lanterns[0].toggle()
lanterns[1].toggle()
print(count_lit(lanterns))`,
      tests: py`@test("A new Lantern has its colour and is not lit")
def t1(k):
    l = k.make(k.cls("Lantern"), "green")
    k.eq(getattr(l, "color", None), "green", "the lantern's color")
    k.eq(getattr(l, "is_lit", None), False, "is_lit for a new lantern")

@test("toggle() switches is_lit on and off")
def t2(k):
    l = k.make(k.cls("Lantern"), "green")
    k.call(l.toggle)
    k.eq(l.is_lit, True, "is_lit after one toggle")
    k.call(l.toggle)
    k.eq(l.is_lit, False, "is_lit after two toggles")

@test("count_lit() counts the lit lanterns")
def t3(k):
    L = k.cls("Lantern")
    ls = [k.make(L, c) for c in "abcd"]
    ls[1].toggle(); ls[3].toggle()
    k.eq(k.call(k.func("count_lit"), ls), 2, "count_lit for 2 lit lanterns")

@test("count_lit() works for an empty list", hidden=True)
def t4(k):
    k.eq(k.call(k.func("count_lit"), []), 0, "count_lit([])")

@test("lanterns holds three lanterns, two of them lit")
def t5(k):
    ls = k.var("lanterns")
    k.eq(len(ls), 3, "the number of lanterns")
    k.eq(sum(1 for l in ls if l.is_lit), 2, "the number of lit lanterns")`,
      hints: [
        "In `__init__`: `self.color = color` and `self.is_lit = False`.",
        "`toggle` is one line: `self.is_lit = not self.is_lit`.",
        "In `count_lit`, start a counter at 0, loop `for lantern in lanterns:`, add 1 when `lantern.is_lit` is True, then return the counter.",
      ],
      quiz: {
        q: "You have `lanterns = [Lantern('a'), Lantern('b')]` and call `lanterns[0].toggle()`. What is `lanterns[1].is_lit`?",
        options: ["False", "True", "It causes an error", "None"],
        answer: 0,
        why: "Each object has its own state. Toggling the first lantern doesn't touch the second.",
      },
      codex: [
        { term: "list of objects", def: "Objects can live in lists: `[Lantern('red'), Lantern('blue')]`. Loop over the list to call each object's methods." },
      ],
    },
  ],
  boss: {
    id: "w1boss",
    name: "The Blueprint Golem",
    title: "The Blueprint Golem awakens",
    emoji: "🗿",
    xp: 300,
    story: py`A golem made of torn blueprints stomps into the village square! It can only be beaten by building a tiny battle game from classes. Each working piece of code you write is a strike against it.

The boss has **3 stages**. Keep all your code in the editor as you go: each attack re-checks earlier stages too.`,
    starter: py`# Stage 1: the Hero class


# Stage 2: the Monster class


# Stage 3: the battle function
`,
    stages: [
      {
        title: "Forge a Hero",
        task: py`Create a class \`Hero\`:
- \`__init__(self, name, hp=100)\` stores \`name\` and \`hp\`.
- \`is_alive()\` returns \`True\` if \`hp\` is more than 0, otherwise \`False\`.`,
        hints: [
          "Store both values in `__init__`: `self.name = name`, `self.hp = hp`.",
          "`is_alive` can be one line: `return self.hp > 0`.",
        ],
        tests: py`@test("Stage 1: Hero stores name and hp (default 100)")
def s1a(k):
    H = k.cls("Hero")
    h = k.make(H, "Ada")
    k.eq(getattr(h, "name", None), "Ada", "hero.name")
    k.eq(getattr(h, "hp", None), 100, "the default hp")
    k.eq(k.make(H, "Bo", 30).hp, 30, "hp for Hero('Bo', 30)")

@test("Stage 1: is_alive() checks hp > 0")
def s1b(k):
    H = k.cls("Hero")
    k.eq(k.call(k.make(H, "A", 5).is_alive), True, "is_alive() with 5 hp")
    k.eq(k.call(k.make(H, "A", 0).is_alive), False, "is_alive() with 0 hp")`,
      },
      {
        title: "Summon a Monster",
        task: py`Create a class \`Monster\`:
- \`__init__(self, name, hp, attack)\` stores all three.
- \`hit(hero)\` lowers the hero's \`hp\` by the monster's \`attack\`, but never below 0.`,
        hints: [
          "A method can change *another* object: inside `hit`, use `hero.hp`.",
          "Subtract, then fix negatives: `hero.hp -= self.attack`, then `if hero.hp < 0: hero.hp = 0`. Or use `max(0, ...)`.",
        ],
        tests: py`@test("Stage 2: Monster stores name, hp and attack")
def s2a(k):
    m = k.make(k.cls("Monster"), "Goblin", 30, 12)
    k.eq((getattr(m, "name", None), getattr(m, "hp", None), getattr(m, "attack", None)), ("Goblin", 30, 12), "(name, hp, attack)")

@test("Stage 2: hit() lowers the hero's hp")
def s2b(k):
    h = k.make(k.cls("Hero"), "Ada", 50)
    m = k.make(k.cls("Monster"), "Goblin", 30, 12)
    k.call(m.hit, h)
    k.eq(h.hp, 38, "hero hp after one hit of 12")

@test("Stage 2: hp never goes below 0")
def s2c(k):
    h = k.make(k.cls("Hero"), "Ada", 5)
    m = k.make(k.cls("Monster"), "Troll", 80, 20)
    k.call(m.hit, h)
    k.eq(h.hp, 0, "hero hp after a big hit")`,
      },
      {
        title: "The Final Blow",
        task: py`Write a **function** \`battle(hero, monster, rounds)\`:
- The monster hits the hero up to \`rounds\` times, stopping early if the hero is no longer alive.
- Return \`True\` if the hero is still alive at the end, otherwise \`False\`.`,
        hints: [
          "Loop with `for _ in range(rounds):` and call `monster.hit(hero)` each time.",
          "Inside the loop, `if not hero.is_alive(): break`. After the loop, `return hero.is_alive()`.",
        ],
        tests: py`@test("Stage 3: the hero survives a short fight")
def s3a(k):
    h = k.make(k.cls("Hero"), "Ada", 100)
    m = k.make(k.cls("Monster"), "Imp", 10, 10)
    k.eq(k.call(k.func("battle"), h, m, 3), True, "battle(...) result")
    k.eq(h.hp, 70, "hero hp after 3 hits of 10")

@test("Stage 3: the hero can fall, and the fight stops")
def s3b(k):
    h = k.make(k.cls("Hero"), "Ada", 25)
    m = k.make(k.cls("Monster"), "Ogre", 50, 10)
    k.eq(k.call(k.func("battle"), h, m, 10), False, "battle(...) result")
    k.eq(h.hp, 0, "hero hp after falling")

@test("Stage 3: zero rounds means no damage", hidden=True)
def s3c(k):
    h = k.make(k.cls("Hero"), "Ada", 40)
    m = k.make(k.cls("Monster"), "Ogre", 50, 10)
    k.eq(k.call(k.func("battle"), h, m, 0), True, "battle with 0 rounds")
    k.eq(h.hp, 40, "hero hp")`,
      },
    ],
    solutions: [], // filled in below
    outro: py`The golem crumbles into a pile of paper. Elder Bram cheers: "You've learned what every builder must know: **classes** are blueprints, **objects** are the things they build, \`__init__\` sets them up and **methods** make them act." The road to the Fortress of Encapsulation opens...`,
  },
};

// Model solutions for each boss stage (each one includes the stages before it).
const HERO = py`class Hero:
    """A hero with a name and hit points."""

    def __init__(self, name, hp=100):
        self.name = name
        self.hp = hp

    def is_alive(self):
        return self.hp > 0`;
const MONSTER = py`class Monster:
    """A monster that attacks heroes."""

    def __init__(self, name, hp, attack):
        self.name = name
        self.hp = hp
        self.attack = attack

    def hit(self, hero):
        hero.hp = max(0, hero.hp - self.attack)`;
const BATTLE = py`def battle(hero, monster, rounds):
    for _ in range(rounds):
        monster.hit(hero)
        if not hero.is_alive():
            break
    return hero.is_alive()`;
world.boss.solutions = [HERO, `${HERO}\n\n\n${MONSTER}`, `${HERO}\n\n\n${MONSTER}\n\n\n${BATTLE}`];

export default world;
