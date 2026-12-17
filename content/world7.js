// World 7: Academy of Pythonia (exceptions, custom exceptions, sorting objects, dataclasses, capstone)
const py = String.raw;

const world = {
  id: "w7",
  name: "Academy of Pythonia",
  topic: "Bringing It All Together",
  emoji: "🏛️",
  color: "#5ec8ff",
  npc: { emoji: "👩‍🏫", name: "Headteacher Ora" },
  intro: py`The **Royal Academy of Pythonia** trains the kingdom's finest programmers, but chaos has scrambled its records. Learn the last tools real programs need (errors, sorting and dataclasses), then face the final challenge: rebuild the Academy's whole management system.`,
  quests: [
    {
      id: "w7q1",
      title: "Raising the Alarm",
      xp: 180,
      story: py`"A student was enrolled with age \`-4\`! Instead of quietly accepting bad data, objects should **raise the alarm** with an exception."`,
      lesson: py`Returning \`False\` is easy to ignore. **Raising an exception** stops the program unless someone deals with it, so bad data can't slip through.

\`\`\`
class Ticket:
    def __init__(self, price):
        if not isinstance(price, (int, float)) or price < 0:
            raise ValueError("price must be a number of 0 or more")
        self.price = price
\`\`\`

Common built-in exceptions:
- \`ValueError\`: right type, wrong value (age \`-4\`)
- \`TypeError\`: wrong type (age \`"ten"\`)

> Validate in \`__init__\` **and** in setters, so an object can never get into a bad state.`,
      uml: { classes: [{ name: "Student", x: 0, y: 0, attrs: ["+ name: str", "- _age: int", "«property» age: int"], methods: ["+ __init__(name, age)"], w: 200 }] },
      example: py`class Temperature:
    """A temperature in Kelvin: can't go below 0."""

    def __init__(self, kelvin):
        if kelvin < 0:
            raise ValueError("Kelvin can't be negative")
        self.kelvin = kelvin


try:
    Temperature(-5)
except ValueError as error:
    print("Caught:", error)`,
      task: py`Create a class \`Student(name, age)\`:
- \`name\` must be a non-empty string, otherwise raise \`ValueError\`.
- \`age\` is a **property** whose setter raises \`TypeError\` if the value isn't an \`int\`, and \`ValueError\` if it's not between **11 and 99**. Store it in \`_age\`.
- \`__init__\` must use the property, so bad ages are refused at creation too.`,
      starter: py`class Student:
    """A student at the Academy."""

    def __init__(self, name, age):
        self.name = name
        self.age = age
`,
      solution: py`class Student:
    """A student at the Academy."""

    def __init__(self, name, age):
        if not isinstance(name, str) or not name.strip():
            raise ValueError("A student needs a name")
        self.name = name
        self.age = age

    @property
    def age(self):
        return self._age

    @age.setter
    def age(self, value):
        if not isinstance(value, int):
            raise TypeError("Age must be a whole number")
        if not 11 <= value <= 99:
            raise ValueError("Age must be between 11 and 99")
        self._age = value


try:
    Student("Zed", 5)
except ValueError as error:
    print("Refused:", error)`,
      tests: py`@test("Valid students are created")
def t1(k):
    s = k.make(k.cls("Student"), "Ada", 16)
    k.eq((s.name, s.age), ("Ada", 16), "(name, age)")

@test("Bad ages raise ValueError")
def t2(k):
    S = k.cls("Student")
    k.raises(ValueError, S, "Ada", 5)
    k.raises(ValueError, S, "Ada", 100)
    s = k.make(S, "Ada", 16)
    k.raises(ValueError, setattr, s, "age", -4)
    k.eq(s.age, 16, "age after a refused change")

@test("Ages that aren't whole numbers raise TypeError")
def t3(k):
    S = k.cls("Student")
    k.raises(TypeError, S, "Ada", "ten")
    k.raises(TypeError, S, "Ada", 15.5)

@test("An empty name raises ValueError")
def t4(k):
    k.raises(ValueError, k.cls("Student"), "", 16)

@test("age is a property stored in _age", hidden=True)
def t5(k):
    S = k.cls("Student")
    k.ok(isinstance(S.__dict__.get("age"), property), "age should be a @property.")
    k.eq(vars(k.make(S, "Bo", 30)).get("_age"), 30, "_age")
    k.ok(k.make(S, "Bo", 11).age == 11 and k.make(S, "Bo", 99).age == 99, "11 and 99 should both be allowed.")`,
      hints: [
        "In `__init__`, check the name first: `if not isinstance(name, str) or not name.strip(): raise ValueError(...)`.",
        "Add an `age` property and setter, storing the value in `self._age`.",
        "In the setter, check the type first (`raise TypeError`), then the range with `11 <= value <= 99` (`raise ValueError`).",
      ],
      quiz: {
        q: "Which exception fits best when an age is the right type but an impossible value, like -4?",
        options: ["ValueError", "TypeError", "NameError", "IndexError"],
        answer: 0,
        why: "`ValueError` means right type, wrong value. `TypeError` is for the wrong type, like the text \"ten\".",
      },
      codex: [
        { term: "raise", def: "Signals an error and stops normal flow: `raise ValueError(\"message\")`. Use it to refuse bad data." },
        { term: "ValueError / TypeError", def: "`ValueError`: right type, bad value. `TypeError`: wrong type altogether." },
      ],
    },
    {
      id: "w7q2",
      title: "Errors of Our Own",
      xp: 180,
      story: py`"When a class is full, the Academy's system just says \`ValueError\`. Not very helpful! Let's create **our own exception** that says exactly what went wrong."`,
      lesson: py`You can create **custom exceptions** by inheriting from \`Exception\` (yes, exceptions are classes too!).

\`\`\`
class OutOfStockError(Exception):
    """Raised when a shop runs out of an item."""


class Shop:
    def __init__(self):
        self.stock = {"apple": 0}

    def buy(self, item):
        if self.stock.get(item, 0) == 0:
            raise OutOfStockError(f"No {item}s left")
        self.stock[item] -= 1
\`\`\`

Custom exceptions make errors **clearer** and let callers catch exactly the problem they expect: \`except OutOfStockError:\`.

> A custom exception can be as simple as a class with a docstring. It inherits everything else from \`Exception\`.`,
      uml: {
        classes: [
          { name: "Exception", x: 0, y: 0, attrs: [], methods: [] },
          { name: "EnrolmentError", x: 0, y: 125, attrs: [], methods: [] },
          { name: "Course", x: 250, y: 60, attrs: ["+ name: str", "+ capacity: int", "+ students: list"], methods: ["+ enrol(name)"], w: 180 },
        ],
        links: [{ from: "EnrolmentError", to: "Exception", kind: "inherit" }, { from: "Course", to: "EnrolmentError", kind: "assoc", label: "raises" }],
      },
      example: py`class TooHotError(Exception):
    """The porridge is too hot."""


def eat(temperature):
    if temperature > 60:
        raise TooHotError(f"{temperature} degrees is too hot!")
    return "Yum"


try:
    eat(90)
except TooHotError as error:
    print("Careful:", error)`,
      task: py`1. Create a custom exception \`EnrolmentError\` that inherits from \`Exception\`.
2. Create \`Course(name, capacity)\` with a \`students\` list and \`enrol(student_name)\` that:
   - raises \`EnrolmentError("Course is full")\` if the course is full;
   - raises \`EnrolmentError\` if that student is already enrolled;
   - otherwise adds the name.`,
      starter: py`class Course:
    """A course with limited places."""

    def __init__(self, name, capacity):
        self.name = name
        self.capacity = capacity
        self.students = []
`,
      solution: py`class EnrolmentError(Exception):
    """Raised when a student can't join a course."""


class Course:
    """A course with limited places."""

    def __init__(self, name, capacity):
        self.name = name
        self.capacity = capacity
        self.students = []

    def enrol(self, student_name):
        if len(self.students) >= self.capacity:
            raise EnrolmentError("Course is full")
        if student_name in self.students:
            raise EnrolmentError(f"{student_name} is already enrolled")
        self.students.append(student_name)


maths = Course("Maths", 1)
maths.enrol("Ada")
try:
    maths.enrol("Bo")
except EnrolmentError as error:
    print("Couldn't enrol:", error)`,
      tests: py`@test("EnrolmentError is a custom exception")
def t1(k):
    E = k.cls("EnrolmentError")
    k.ok(issubclass(E, Exception), "EnrolmentError should inherit from Exception.")
    k.ok(E is not Exception and E is not ValueError, "Make your own class, don't reuse a built-in one.")

@test("enrol() adds students")
def t2(k):
    c = k.make(k.cls("Course"), "Maths", 3)
    k.call(c.enrol, "Ada"); k.call(c.enrol, "Bo")
    k.eq(c.students, ["Ada", "Bo"], "students")

@test("A full course raises EnrolmentError")
def t3(k):
    c = k.make(k.cls("Course"), "Maths", 1)
    c.enrol("Ada")
    err = k.raises(k.cls("EnrolmentError"), c.enrol, "Bo")
    k.eq(str(err), "Course is full", "the error message")
    k.eq(c.students, ["Ada"], "students after the refused enrolment")

@test("Enrolling twice raises EnrolmentError")
def t4(k):
    c = k.make(k.cls("Course"), "Maths", 5)
    c.enrol("Ada")
    k.raises(k.cls("EnrolmentError"), c.enrol, "Ada")
    k.eq(c.students, ["Ada"], "students")`,
      hints: [
        "The whole exception can be two lines: `class EnrolmentError(Exception):` plus a docstring.",
        "In `enrol`, check `len(self.students) >= self.capacity` first and `raise EnrolmentError(\"Course is full\")`.",
        "Then check `if student_name in self.students:` and raise again. Otherwise append.",
      ],
      quiz: {
        q: "How do you create your own exception type in Python?",
        options: ["Write a class that inherits from Exception", "Call `Exception.create(\"Name\")`", "Use `raise NewError` without defining it", "Add it to a list of errors"],
        answer: 0,
        why: "Exceptions are classes: `class EnrolmentError(Exception):` makes a new kind of error you can raise and catch.",
      },
      codex: [
        { term: "custom exception", def: "Your own error type: `class EnrolmentError(Exception):`. Makes problems clearer and easier to catch precisely." },
      ],
    },
    {
      id: "w7q3",
      title: "Catching Falling Stars",
      xp: 180,
      story: py`"The enrolment desk crashes every time a course is full! Errors are fine, but the desk must **catch** them and show a friendly message instead of falling over."`,
      lesson: py`\`try\` / \`except\` lets you **handle** errors:

\`\`\`
try:
    risky()                       # code that might fail
except ValueError as error:       # runs only if that error happens
    print("Problem:", error)
else:
    print("It worked!")           # runs only if there was NO error
finally:
    print("Always runs")          # runs either way, e.g. to tidy up
\`\`\`

- Catch the **specific** error you expect. A bare \`except:\` hides real bugs.
- You can have several \`except\` blocks for different errors.
- \`as error\` gives you the exception object, and \`str(error)\` is its message.`,
      example: py`def safe_divide(a, b):
    try:
        result = a / b
    except ZeroDivisionError:
        return "Can't divide by zero"
    else:
        return f"Answer: {result}"


print(safe_divide(10, 2))
print(safe_divide(1, 0))`,
      task: py`\`EnrolmentError\` and \`Course\` are given. Write a function \`safe_enrol(course, name)\` that tries to enrol the student and returns:
- \`"Ada enrolled in Maths"\` if it worked (use \`else\`);
- \`"Could not enrol Ada: Course is full"\` (the error's message) if an \`EnrolmentError\` happened.

It must **not** catch other kinds of error: a \`TypeError\` should still escape.`,
      starter: py`class EnrolmentError(Exception):
    """Raised when a student can't join a course."""


class Course:
    """A course with limited places."""

    def __init__(self, name, capacity):
        self.name = name
        self.capacity = capacity
        self.students = []

    def enrol(self, student_name):
        if not isinstance(student_name, str):
            raise TypeError("Student names must be text")
        if len(self.students) >= self.capacity:
            raise EnrolmentError("Course is full")
        if student_name in self.students:
            raise EnrolmentError(f"{student_name} is already enrolled")
        self.students.append(student_name)


def safe_enrol(course, name):
    course.enrol(name)
`,
      solution: py`class EnrolmentError(Exception):
    """Raised when a student can't join a course."""


class Course:
    """A course with limited places."""

    def __init__(self, name, capacity):
        self.name = name
        self.capacity = capacity
        self.students = []

    def enrol(self, student_name):
        if not isinstance(student_name, str):
            raise TypeError("Student names must be text")
        if len(self.students) >= self.capacity:
            raise EnrolmentError("Course is full")
        if student_name in self.students:
            raise EnrolmentError(f"{student_name} is already enrolled")
        self.students.append(student_name)


def safe_enrol(course, name):
    try:
        course.enrol(name)
    except EnrolmentError as error:
        return f"Could not enrol {name}: {error}"
    else:
        return f"{name} enrolled in {course.name}"


maths = Course("Maths", 1)
print(safe_enrol(maths, "Ada"))
print(safe_enrol(maths, "Bo"))`,
      tests: py`@test("A successful enrolment returns a success message")
def t1(k):
    c = k.make(k.cls("Course"), "Maths", 2)
    k.eq(k.call(k.func("safe_enrol"), c, "Ada"), "Ada enrolled in Maths", "safe_enrol(maths, 'Ada')")
    k.eq(c.students, ["Ada"], "students")

@test("A full course gives a friendly message instead of crashing")
def t2(k):
    c = k.make(k.cls("Course"), "Maths", 1)
    c.enrol("Ada")
    k.eq(k.call(k.func("safe_enrol"), c, "Bo"), "Could not enrol Bo: Course is full", "safe_enrol on a full course")

@test("The error's own message is used")
def t3(k):
    c = k.make(k.cls("Course"), "Art", 5)
    c.enrol("Ada")
    k.eq(k.call(k.func("safe_enrol"), c, "Ada"), "Could not enrol Ada: Ada is already enrolled", "safe_enrol for a duplicate")

@test("Other errors are not swallowed")
def t4(k):
    c = k.make(k.cls("Course"), "Art", 5)
    try:
        k.func("safe_enrol")(c, 42)
    except TypeError:
        return
    except Exception as e:
        raise TestFail(f"Expected the TypeError to escape, but got {type(e).__name__}.")
    raise TestFail("safe_enrol caught a TypeError. Only catch EnrolmentError.")`,
      hints: [
        "Wrap the call: `try:` then `course.enrol(name)`.",
        "Add `except EnrolmentError as error:` and return the message with `{error}` in an f-string.",
        "Add `else:` returning the success message. Don't add a bare `except:`.",
      ],
      quiz: {
        q: "When does the `else` block of a try statement run?",
        options: ["Only when the try block raised no exception", "Only when an exception was raised", "Always, like finally", "Never: it's not allowed with try"],
        answer: 0,
        why: "`else` runs when the `try` block finished without errors; `finally` runs no matter what.",
      },
      codex: [
        { term: "try / except / else / finally", def: "`try` risky code; `except SomeError` handles that error; `else` runs if nothing failed; `finally` always runs." },
      ],
    },
    {
      id: "w7q4",
      title: "The Grand Rankings",
      xp: 190,
      story: py`"Exam results are in, and the scrolls are in a terrible muddle. Sort the students by score, **best first**, so we can crown the top of the class!"`,
      lesson: py`\`sorted()\` can sort objects if you tell it **what to sort by** with a \`key\` function:

\`\`\`
class Runner:
    def __init__(self, name, time):
        self.name, self.time = name, time

runners = [Runner("Ada", 12.1), Runner("Bo", 11.4)]

fastest_first = sorted(runners, key=lambda r: r.time)
slowest_first = sorted(runners, key=lambda r: r.time, reverse=True)
winner = min(runners, key=lambda r: r.time)
\`\`\`

- \`lambda r: r.time\` is a tiny inline function: "given r, give back r.time".
- \`reverse=True\` sorts from biggest to smallest.
- To break ties, return a tuple: \`key=lambda r: (-r.score, r.name)\` sorts by score (high first), then name A to Z.`,
      example: py`class Pet:
    """A pet with an age."""

    def __init__(self, name, age):
        self.name = name
        self.age = age


pets = [Pet("Rex", 7), Pet("Mog", 2), Pet("Tiny", 12)]
for pet in sorted(pets, key=lambda p: p.age):
    print(pet.name, pet.age)`,
      task: py`\`Result(student, score)\` is given. Write two functions:
- \`rank(results)\`: returns a **new** list sorted by score, **highest first**. Students with equal scores are sorted by name, A to Z.
- \`top_student(results)\`: returns the **name** of the student with the highest score (\`None\` for an empty list).`,
      starter: py`class Result:
    """One student's exam result."""

    def __init__(self, student, score):
        self.student = student
        self.score = score


def rank(results):
    return results


def top_student(results):
    pass
`,
      solution: py`class Result:
    """One student's exam result."""

    def __init__(self, student, score):
        self.student = student
        self.score = score


def rank(results):
    return sorted(results, key=lambda r: (-r.score, r.student))


def top_student(results):
    if not results:
        return None
    return rank(results)[0].student


exams = [Result("Bo", 72), Result("Ada", 91), Result("Cy", 72)]
print([r.student for r in rank(exams)], top_student(exams))`,
      tests: py`@test("rank() puts the highest score first")
def t1(k):
    R = k.cls("Result")
    rs = [k.make(R, "Bo", 72), k.make(R, "Ada", 91), k.make(R, "Cy", 50)]
    k.eq([r.student for r in k.call(k.func("rank"), rs)], ["Ada", "Bo", "Cy"], "the ranked names")

@test("Ties are broken by name, A to Z")
def t2(k):
    R = k.cls("Result")
    rs = [k.make(R, "Zed", 80), k.make(R, "Amy", 80), k.make(R, "Max", 95)]
    k.eq([r.student for r in k.call(k.func("rank"), rs)], ["Max", "Amy", "Zed"], "the ranked names")

@test("rank() returns a new list and leaves the original alone")
def t3(k):
    R = k.cls("Result")
    rs = [k.make(R, "Bo", 1), k.make(R, "Ada", 2)]
    out = k.call(k.func("rank"), rs)
    k.ok(out is not rs, "Return a new list (sorted() does this).")
    k.eq([r.student for r in rs], ["Bo", "Ada"], "the original order")

@test("top_student() finds the best student")
def t4(k):
    R = k.cls("Result")
    rs = [k.make(R, "Bo", 72), k.make(R, "Ada", 91)]
    k.eq(k.call(k.func("top_student"), rs), "Ada", "top_student(...)")
    k.eq(k.call(k.func("top_student"), []), None, "top_student([])")`,
      hints: [
        "Use `sorted(results, key=...)`. It returns a new list.",
        "For highest first with name ties A to Z, sort by a tuple: `key=lambda r: (-r.score, r.student)`.",
        "`top_student` can return `rank(results)[0].student`, after checking for an empty list.",
      ],
      quiz: {
        q: "What does `sorted(people, key=lambda p: p.age)` do?",
        options: ["Returns a new list of people sorted by age, youngest first", "Sorts the original list in place by name", "Returns only the ages", "Raises an error: objects can't be sorted"],
        answer: 0,
        why: "The key function tells `sorted` what to compare: here each person's age. It returns a new list.",
      },
      codex: [
        { term: "sorted(..., key=...)", def: "Sorts objects by whatever the key function returns: `sorted(results, key=lambda r: r.score, reverse=True)`." },
        { term: "lambda", def: "A tiny unnamed function written inline: `lambda r: r.score` means \"given r, return r.score\"." },
      ],
    },
    {
      id: "w7q5",
      title: "The Scribe's Shortcut",
      xp: 190,
      story: py`"The library scribes are tired of writing the same \`__init__\`, \`__repr__\` and \`__eq__\` for every simple record class. There's a royal shortcut: the **dataclass**!"`,
      lesson: py`For classes that mainly **hold data**, \`@dataclass\` writes the boring methods for you.

\`\`\`
from dataclasses import dataclass

@dataclass
class Point:
    x: int
    y: int = 0          # a default value

p = Point(3)
print(p)                # Point(x=3, y=0)    <- __repr__ for free
print(p == Point(3, 0)) # True               <- __eq__ for free
\`\`\`

- List the fields with **type hints** (\`name: type\`). Fields with defaults go last.
- \`__init__\`, \`__repr__\` and \`__eq__\` are generated automatically.
- You can still add your own methods and properties.`,
      uml: { classes: [{ name: "«dataclass» Book", x: 0, y: 0, attrs: ["+ title: str", "+ author: str", "+ pages: int = 0"], methods: ["+ is_long(): bool"], w: 200 }] },
      example: py`from dataclasses import dataclass


@dataclass
class Card:
    """A playing card."""
    rank: str
    suit: str = "hearts"


print(Card("Q"))
print(Card("Q") == Card("Q", "hearts"))`,
      task: py`Use \`@dataclass\` to create \`Book\` with fields \`title: str\`, \`author: str\` and \`pages: int = 0\`, plus a method \`is_long()\` that returns \`True\` if the book has more than 300 pages.

Don't write \`__init__\`, \`__repr__\` or \`__eq__\` yourself: let the dataclass make them.`,
      starter: py`class Book:
    """A book record."""
`,
      solution: py`from dataclasses import dataclass


@dataclass
class Book:
    """A book record."""
    title: str
    author: str
    pages: int = 0

    def is_long(self):
        return self.pages > 300


print(Book("Dune", "Herbert", 412))`,
      tests: py`@test("Book is a dataclass")
def t1(k):
    import dataclasses
    B = k.cls("Book")
    k.ok(dataclasses.is_dataclass(B), "Put @dataclass above class Book.")
    k.eq([f.name for f in dataclasses.fields(B)], ["title", "author", "pages"], "the dataclass fields")

@test("The generated __init__ and default pages")
def t2(k):
    b = k.make(k.cls("Book"), "Dune", "Herbert")
    k.eq((b.title, b.author, b.pages), ("Dune", "Herbert", 0), "(title, author, pages)")

@test("Free __repr__ and __eq__")
def t3(k):
    B = k.cls("Book")
    k.eq(repr(k.make(B, "Dune", "Herbert", 412)), "Book(title='Dune', author='Herbert', pages=412)", "repr(...)")
    k.eq(k.make(B, "A", "B", 1) == k.make(B, "A", "B", 1), True, "two equal books")

@test("is_long() checks for more than 300 pages")
def t4(k):
    B = k.cls("Book")
    k.eq(k.call(k.make(B, "a", "b", 301).is_long), True, "is_long() with 301 pages")
    k.eq(k.call(k.make(B, "a", "b", 300).is_long), False, "is_long() with 300 pages")

@test("The boring methods aren't hand-written", hidden=True)
def t5(k):
    node = k.class_node("Book")
    import ast
    names = [n.name for n in node.body if isinstance(n, ast.FunctionDef)]
    k.ok(not set(names) & {"__init__", "__repr__", "__eq__"}, "Let @dataclass generate __init__, __repr__ and __eq__.")`,
      hints: [
        "Start with `from dataclasses import dataclass` and put `@dataclass` above the class.",
        "Fields are written with type hints in the class body: `title: str`, `author: str`, `pages: int = 0`.",
        "Then add a normal method: `def is_long(self): return self.pages > 300`.",
      ],
      quiz: {
        q: "Which methods does `@dataclass` write for you automatically?",
        options: ["`__init__`, `__repr__` and `__eq__`", "Only `__str__`", "Getters and setters for every field", "None: it just adds type checking"],
        answer: 0,
        why: "A dataclass generates `__init__`, `__repr__` and `__eq__` from its fields.",
      },
      codex: [
        { term: "@dataclass", def: "Generates `__init__`, `__repr__` and `__eq__` from fields written as type hints: `title: str`, `pages: int = 0`." },
      ],
    },
  ],
  boss: {
    id: "w7boss",
    name: "The Chaos Headmaster",
    title: "Final Boss: The Academy of Pythonia",
    emoji: "🧛",
    xp: 800,
    story: py`The Chaos Headmaster has scrambled every record in the Academy! To restore order, you must build the **Academy's whole management system**, using everything you've learned: abstraction, inheritance, encapsulation, custom exceptions, composition, aggregation and polymorphism.

This is a **5-stage** battle. Each stage adds to the same program. Take it one stage at a time, and use hints if you need them.`,
    starter: py`from abc import ABC, abstractmethod

# Stage 1: Person


# Stage 2: Student and Teacher


# Stage 3: EnrolmentError and Course


# Stage 4: School


# Stage 5: reports (more School methods)
`,
    stages: [
      {
        title: "Every person in the Academy",
        task: py`Create an **abstract** class \`Person(ABC)\`:
- \`__init__(self, name, email)\`: stores both. If \`email\` doesn't contain \`"@"\`, raise \`ValueError\`.
- an **abstract** method \`role()\`.
- \`__str__\` returning e.g. \`"Ada Lovelace (Student)"\`, using \`self.role()\`.`,
        hints: [
          "`if \"@\" not in email: raise ValueError(\"Invalid email\")`.",
          "`__str__` returns `f\"{self.name} ({self.role()})\"`. It works because subclasses will define role().",
        ],
        tests: py`@test("Stage 1: Person is abstract with an abstract role()")
def a1a(k):
    P = k.cls("Person")
    k.ok("role" in getattr(P, "__abstractmethods__", ()), "role should be an @abstractmethod.")
    k.raises(TypeError, P, "x", "x@y.z")

@test("Stage 1: emails are validated and __str__ uses role()")
def a1b(k):
    class Guest(k.cls("Person")):
        def role(self):
            return "Guest"
    g = Guest("Ada Lovelace", "ada@academy.py")
    k.eq(str(g), "Ada Lovelace (Guest)", "str(person)")
    k.eq(g.email, "ada@academy.py", "email")
    k.raises(ValueError, Guest, "Bo", "not-an-email")`,
      },
      {
        title: "Students and teachers",
        task: py`Create two subclasses of \`Person\`:
- \`Student(name, email, student_id)\`: \`role()\` returns \`"Student"\`. Grades are kept in a **private** dictionary \`__grades\` (module name to score). \`add_grade(module, score)\` raises \`ValueError\` unless \`score\` is between 0 and 100. A read-only property \`average\` returns the mean score, rounded to 1 decimal place, or \`0\` with no grades.
- \`Teacher(name, email, subject)\`: \`role()\` returns \`"Teacher"\`.`,
        hints: [
          "Both subclasses call `super().__init__(name, email)` first.",
          "`self.__grades = {}`; `add_grade` checks `0 <= score <= 100` then stores `self.__grades[module] = score`.",
          "`average`: `if not self.__grades: return 0`, else `round(sum(self.__grades.values()) / len(self.__grades), 1)`.",
        ],
        tests: py`@test("Stage 2: Student and Teacher are People with roles")
def a2a(k):
    P = k.cls("Person")
    s = k.make(k.cls("Student"), "Ada", "ada@a.py", "S1")
    t = k.make(k.cls("Teacher"), "Ora", "ora@a.py", "OOP")
    k.ok(isinstance(s, P) and isinstance(t, P), "Student and Teacher should inherit from Person.")
    k.eq((str(s), str(t)), ("Ada (Student)", "Ora (Teacher)"), "str of a student and a teacher")
    k.eq((s.student_id, t.subject), ("S1", "OOP"), "(student_id, subject)")

@test("Stage 2: grades are private, validated and averaged")
def a2b(k):
    S = k.cls("Student")
    s = k.make(S, "Ada", "ada@a.py", "S1")
    k.eq(s.average, 0, "average with no grades")
    k.call(s.add_grade, "OOP", 90); k.call(s.add_grade, "Maths", 75)
    k.eq(s.average, 82.5, "average of 90 and 75")
    k.raises(ValueError, s.add_grade, "Art", 101)
    k.eq(k.private_attr(s, "__grades"), {"OOP": 90, "Maths": 75}, "the private grades")
    k.ok(isinstance(S.__dict__.get("average"), property) and S.__dict__["average"].fset is None, "average should be a read-only property.")`,
      },
      {
        title: "Courses with limits",
        task: py`- Create a custom exception \`EnrolmentError(Exception)\`.
- Create \`Course(code, title, teacher, capacity)\` with a \`students\` list:
  - \`enrol(student)\` adds a **Student object**. Raise \`EnrolmentError\` if the course is full or the student is already enrolled. Raise \`TypeError\` if it isn't a \`Student\`.
  - \`__len__\` returns the number of students.`,
        hints: [
          "Check `isinstance(student, Student)` first and raise TypeError.",
          "Then check fullness with `len(self.students) >= self.capacity` and duplicates with `student in self.students`.",
        ],
        tests: py`@test("Stage 3: courses enrol students")
def a3a(k):
    S, T, C = k.cls("Student"), k.cls("Teacher"), k.cls("Course")
    ora = k.make(T, "Ora", "o@a.py", "OOP")
    c = k.make(C, "OOP101", "Intro to OOP", ora, 2)
    ada = k.make(S, "Ada", "a@a.py", "S1")
    k.call(c.enrol, ada)
    k.eq(len(c), 1, "len(course)")
    k.ok(c.students[0] is ada and c.teacher is ora, "The course should hold the same Student and Teacher objects.")

@test("Stage 3: enrolment rules")
def a3b(k):
    S, T, C, E = k.cls("Student"), k.cls("Teacher"), k.cls("Course"), k.cls("EnrolmentError")
    k.ok(issubclass(E, Exception) and E is not Exception, "EnrolmentError should be your own Exception subclass.")
    c = k.make(C, "OOP101", "Intro", k.make(T, "Ora", "o@a.py", "OOP"), 1)
    ada = k.make(S, "Ada", "a@a.py", "S1")
    c.enrol(ada)
    k.raises(E, c.enrol, ada)
    k.raises(E, c.enrol, k.make(S, "Bo", "b@a.py", "S2"))
    k.raises(TypeError, k.make(C, "X", "Y", None, 5).enrol, "Ada")`,
      },
      {
        title: "The School itself",
        task: py`Create \`School(name)\` that **aggregates** people and courses made elsewhere:
- \`add_person(person)\` and \`add_course(course)\`;
- \`find(name)\` returns the person with that name, or \`None\`;
- \`students()\` and \`teachers()\` return lists of just the students / teachers, using \`isinstance\`.`,
        hints: [
          "Keep `self.people = []` and `self.courses = []`.",
          "`students()` is `[p for p in self.people if isinstance(p, Student)]`.",
        ],
        tests: py`@test("Stage 4: the school gathers people and courses")
def a4a(k):
    S, T, Sc = k.cls("Student"), k.cls("Teacher"), k.cls("School")
    school = k.make(Sc, "Academy")
    ada, ora = k.make(S, "Ada", "a@a.py", "S1"), k.make(T, "Ora", "o@a.py", "OOP")
    k.call(school.add_person, ada); k.call(school.add_person, ora)
    k.ok(k.call(school.find, "Ada") is ada, "find('Ada') should return the Ada object.")
    k.eq(k.call(school.find, "Nobody"), None, "find('Nobody')")
    k.ok(k.call(school.students) == [ada] and k.call(school.teachers) == [ora], "students() and teachers() should split people by type.")

@test("Stage 4: courses can be added")
def a4b(k):
    Sc, C, T = k.cls("School"), k.cls("Course"), k.cls("Teacher")
    school = k.make(Sc, "Academy")
    c = k.make(C, "OOP101", "Intro", k.make(T, "Ora", "o@a.py", "OOP"), 5)
    k.call(school.add_course, c)
    k.ok(school.courses == [c], "school.courses should hold the course.")`,
      },
      {
        title: "Restore the records",
        task: py`Add three report methods to \`School\`:
- \`top_students(n)\`: the \`n\` students with the highest average, best first (ties by name A to Z).
- \`directory()\`: a list of \`str(person)\` for **everyone**, sorted alphabetically. This uses each class's own \`role()\`: polymorphism!
- \`course_report(code)\`: for the course with that code, return \`"OOP101 Intro to OOP: 2/30 students, taught by Ora"\`. If there is no such course, raise \`KeyError\`.`,
        hints: [
          "`sorted(self.students(), key=lambda s: (-s.average, s.name))[:n]`.",
          "`directory` is `sorted(str(p) for p in self.people)`.",
          "Loop over `self.courses` to find the code. Use `len(course)`, `course.capacity` and `course.teacher.name`. After the loop, `raise KeyError(code)`.",
        ],
        tests: py`@test("Stage 5: top_students() ranks by average")
def a5a(k):
    S, Sc = k.cls("Student"), k.cls("School")
    school = k.make(Sc, "Academy")
    data = [("Bo", 70), ("Ada", 92), ("Cy", 70), ("Di", 85)]
    for i, (name, score) in enumerate(data):
        s = k.make(S, name, f"{name}@a.py", f"S{i}")
        s.add_grade("OOP", score)
        school.add_person(s)
    k.eq([s.name for s in k.call(school.top_students, 3)], ["Ada", "Di", "Bo"], "top_students(3)")

@test("Stage 5: the directory lists everyone by role")
def a5b(k):
    S, T, Sc = k.cls("Student"), k.cls("Teacher"), k.cls("School")
    school = k.make(Sc, "Academy")
    school.add_person(k.make(T, "Ora", "o@a.py", "OOP"))
    school.add_person(k.make(S, "Ada", "a@a.py", "S1"))
    k.eq(k.call(school.directory), ["Ada (Student)", "Ora (Teacher)"], "directory()")

@test("Stage 5: course reports")
def a5c(k):
    S, T, C, Sc = k.cls("Student"), k.cls("Teacher"), k.cls("Course"), k.cls("School")
    school = k.make(Sc, "Academy")
    c = k.make(C, "OOP101", "Intro to OOP", k.make(T, "Ora", "o@a.py", "OOP"), 30)
    c.enrol(k.make(S, "Ada", "a@a.py", "S1")); c.enrol(k.make(S, "Bo", "b@a.py", "S2"))
    school.add_course(c)
    k.eq(k.call(school.course_report, "OOP101"), "OOP101 Intro to OOP: 2/30 students, taught by Ora", "course_report('OOP101')")
    k.raises(KeyError, school.course_report, "NOPE")`,
      },
    ],
    solutions: [],
    outro: py`The Chaos Headmaster shrieks as every record snaps back into place. The Academy's bells ring across Pythonia! Headteacher Ora hands you a golden scroll: "Abstraction, inheritance, encapsulation, polymorphism, relationships and robust error handling, all in one working system. **You are a true master of object-oriented programming.**"`,
  },
};

const P1 = py`from abc import ABC, abstractmethod


class Person(ABC):
    """Anyone at the Academy."""

    def __init__(self, name, email):
        if "@" not in email:
            raise ValueError("Invalid email address")
        self.name = name
        self.email = email

    @abstractmethod
    def role(self):
        pass

    def __str__(self):
        return f"{self.name} ({self.role()})"`;
const P2 = py`class Student(Person):
    """A student with private grades."""

    def __init__(self, name, email, student_id):
        super().__init__(name, email)
        self.student_id = student_id
        self.__grades = {}

    def role(self):
        return "Student"

    def add_grade(self, module, score):
        if not 0 <= score <= 100:
            raise ValueError("Scores must be between 0 and 100")
        self.__grades[module] = score

    @property
    def average(self):
        if not self.__grades:
            return 0
        return round(sum(self.__grades.values()) / len(self.__grades), 1)


class Teacher(Person):
    """A teacher of one subject."""

    def __init__(self, name, email, subject):
        super().__init__(name, email)
        self.subject = subject

    def role(self):
        return "Teacher"`;
const P3 = py`class EnrolmentError(Exception):
    """Raised when a student can't join a course."""


class Course:
    """A course taught by a teacher, with limited places."""

    def __init__(self, code, title, teacher, capacity):
        self.code = code
        self.title = title
        self.teacher = teacher
        self.capacity = capacity
        self.students = []

    def enrol(self, student):
        if not isinstance(student, Student):
            raise TypeError("Only students can enrol")
        if len(self.students) >= self.capacity:
            raise EnrolmentError(f"{self.code} is full")
        if student in self.students:
            raise EnrolmentError(f"{student.name} is already enrolled")
        self.students.append(student)

    def __len__(self):
        return len(self.students)`;
const SCHOOL_HEAD = py`class School:
    """The Academy: gathers people and courses."""

    def __init__(self, name):
        self.name = name
        self.people = []
        self.courses = []

    def add_person(self, person):
        self.people.append(person)

    def add_course(self, course):
        self.courses.append(course)

    def find(self, name):
        for person in self.people:
            if person.name == name:
                return person
        return None

    def students(self):
        return [p for p in self.people if isinstance(p, Student)]

    def teachers(self):
        return [p for p in self.people if isinstance(p, Teacher)]`;
const SCHOOL_REPORTS = py`

    def top_students(self, n):
        ranked = sorted(self.students(), key=lambda s: (-s.average, s.name))
        return ranked[:n]

    def directory(self):
        return sorted(str(person) for person in self.people)

    def course_report(self, code):
        for course in self.courses:
            if course.code == code:
                return (f"{course.code} {course.title}: {len(course)}/{course.capacity} "
                        f"students, taught by {course.teacher.name}")
        raise KeyError(code)`;
const J = (...parts) => parts.join("\n\n\n") + "\n";
world.boss.solutions = [
  J(P1),
  J(P1, P2),
  J(P1, P2, P3),
  J(P1, P2, P3, SCHOOL_HEAD),
  J(P1, P2, P3, SCHOOL_HEAD + SCHOOL_REPORTS),
];

export default world;
