# MongoDB Lab: Create, Update & Delete (CUD)

### Student Worksheet

**What you need:** a MongoDB Atlas account (free tier) and MongoDB Compass installed on your computer. You will type every command in Compass's built-in **`>_ mongosh`** shell.

**What you will learn:**
- How to **create** a database, a collection, and documents
- How to **update** documents — including fields inside objects and items inside arrays
- How to **delete** documents safely
- How to read the result MongoDB sends back so you know your command actually worked

**How to use this worksheet:** Parts 1–4 are the basics — do these first. Parts 5–10 go deeper. Then do the exercises in Parts 11–13. Type the commands yourself instead of copy-pasting; you will remember them much better.

> **Before you start:** connect Compass to your Atlas cluster and open the **`>_ mongosh`** tab at the bottom of the Compass window. That shell is where you type every command in this worksheet.

---

## Part 1 — Create a Database and a Collection

In MongoDB you do **not** run a "create database" command. A database and a collection are created automatically the first time you insert a document into them.

**Run this:**
```js
use school
```

**What you should see:**
```
switched to db school
```

**Now run this:**
```js
db.students.insertOne({
  name: "Aisha Khan",
  age: 20,
  major: "Computer Science",
  gpa: 3.7
})
```

**What you should see:** a result containing `acknowledged: true` and an `insertedId` (a long `ObjectId` value that MongoDB generated for you).

Both the `school` database and the `students` collection now exist.

> **Try it in Compass:** look at the left sidebar. Click the refresh icon and you will see `school` → `students` appear. Click the collection and open the **Documents** tab — that is the same document you just inserted, shown as a list instead of shell text.

---

## Part 2 — CREATE: Inserting Documents

### 2.1 Insert one document — `insertOne()`

**Run this:**
```js
db.students.insertOne({
  name: "Liam Smith",
  age: 22,
  major: "Mathematics",
  gpa: 3.2
})
```

### 2.2 Insert several documents at once — `insertMany()`

Notice the square brackets `[ ]` — you are passing a **list** of documents.

**Run this:**
```js
db.students.insertMany([
  { name: "Maria Garcia", age: 21, major: "Biology", gpa: 3.9 },
  { name: "Wei Chen", age: 23, major: "Physics", gpa: 3.5 },
  { name: "Fatima Ali", age: 19, major: "Computer Science", gpa: 3.8 }
])
```

**What you should see:** `insertedIds` listing 3 new IDs.

### 2.3 Checking your work

These two commands are all you need in this lab:

```js
db.students.countDocuments()   // how many documents are in the collection?
db.students.find()             // show me the documents
```

**Run `db.students.countDocuments()` now. You should get `5`.**

If you got a different number, you may have run a command twice. Delete everything and start Part 2 again:
```js
db.students.deleteMany({})
```

---

## Part 3 — UPDATE: Changing Documents

Every update command has **two parts**:

```js
db.students.updateOne(
  { name: "Liam Smith" },      // 1. FILTER — which document(s)?
  { $set: { gpa: 3.4 } }       // 2. UPDATE — what should change?
)
```

The `$set` is required. Without it you get an error.

### 3.1 Update one document — `updateOne()`

**Run this:**
```js
db.students.updateOne(
  { name: "Liam Smith" },
  { $set: { gpa: 3.4 } }
)
```

**What you should see:**
```js
{ acknowledged: true, insertedId: null, matchedCount: 1, modifiedCount: 1, upsertedCount: 0 }
```

`matchedCount: 1` means it found the document. `modifiedCount: 1` means it actually changed it.

### 3.2 Update many documents — `updateMany()`

`updateOne` changes **only the first match**, even if 10 documents match your filter. To change all of them, use `updateMany`.

**Run this:**
```js
db.students.updateMany(
  { major: "Computer Science" },
  { $set: { scholarship: true } }
)
```

**What you should see:** `matchedCount: 2, modifiedCount: 2` (Aisha and Fatima).

### 3.3 An empty filter means *every document*

**Run this:**
```js
db.students.updateMany(
  {},
  { $inc: { age: 1 } }
)
```

`$inc` adds to a number. Everyone just got one year older.

**Check it:** run `db.students.find()` — the ages are now 21, 23, 22, 24, 20.

> `{}` means "match everything". Be careful with it — it is also what makes `deleteMany({})` wipe a whole collection.

### 3.4 `$set` also *adds* fields that don't exist

**Run this:**
```js
db.students.updateOne(
  { name: "Maria Garcia" },
  { $set: { email: "maria.garcia@school.edu" } }
)
```

**Check it:** run `db.students.findOne({ name: "Maria Garcia" })`. She now has an `email` field. Nobody else does — and that is completely fine in MongoDB. Documents in the same collection do not have to look alike.

### 3.5 `replaceOne()` — swap the whole document

**Run this:**
```js
db.students.replaceOne(
  { name: "Wei Chen" },
  { name: "Wei Chen", age: 24, major: "Engineering", gpa: 3.6 }
)
```

**Check it:** run `db.students.findOne({ name: "Wei Chen" })`.

**Question to answer for yourself:** Wei Chen had a `major` of "Physics" before. What happened to it? What would have happened to his `email` field if he'd had one?

> `updateOne` changes only the fields you list. `replaceOne` throws away everything that isn't in the new document. This is the difference students most often get wrong.

---

## Part 4 — DELETE: Removing Documents

There is **no undo**. Your data lives on a real server in the cloud, not on your laptop.

### 4.1 Delete one document
```js
db.students.deleteOne({ name: "Liam Smith" })
```

**What you should see:** `deletedCount: 1`

### 4.2 Delete everything that matches a condition
```js
db.students.deleteMany({ gpa: { $lt: 3.0 } })
```

**What you should see:** `deletedCount: 0` — nobody currently has a GPA below 3.0. That's normal.

### 4.3 Empty a collection but keep it
```js
db.students.deleteMany({})
```

**Run `db.students.countDocuments()`** — you should get `0`. The collection still exists; it's just empty.

### 4.4 Delete the collection itself
```js
db.students.drop()
```

**What you should see:** `true`

**Check it in Compass:** refresh the sidebar. The `students` collection is gone.

---

# Part 2 of the Lab — Going Deeper

Everything so far used flat, simple documents. Real data has **objects inside objects** and **arrays**. The rest of this worksheet works with data that looks more like the real thing.

---

## Part 5 — A Richer Dataset

Run this whole block. It deletes the old `students` collection and creates a new one with 5 students.

**You can re-run this block at any time** to reset your data if you get lost. That is what it's for.

```js
use school

db.students.drop()

db.students.insertMany([
  {
    _id: 1,
    name: "Aisha Khan",
    age: 20,
    major: "Computer Science",
    gpa: 3.7,
    contact: { email: "aisha@school.edu", phone: "555-0101" },
    courses: [
      { code: "CS101", title: "Intro to Programming", grade: "A" },
      { code: "MA110", title: "Calculus I", grade: "B+" }
    ],
    tags: ["honors"]
  },
  {
    _id: 2,
    name: "Liam Smith",
    age: 22,
    major: "Mathematics",
    gpa: 3.2,
    contact: { email: "liam@school.edu", phone: "555-0102" },
    courses: [
      { code: "MA110", title: "Calculus I", grade: "A-" }
    ],
    tags: []
  },
  {
    _id: 3,
    name: "Maria Garcia",
    age: 21,
    major: "Biology",
    gpa: 3.9,
    contact: { email: "maria@school.edu", phone: "555-0103" },
    courses: [
      { code: "BI200", title: "Genetics", grade: "A" },
      { code: "CH101", title: "Chemistry I", grade: "A-" }
    ],
    tags: ["honors", "research"]
  },
  {
    _id: 4,
    name: "Wei Chen",
    age: 23,
    major: "Physics",
    gpa: 3.5,
    contact: { email: "wei@school.edu", phone: "555-0104" },
    courses: [
      { code: "PH150", title: "Mechanics", grade: "B" }
    ],
    tags: []
  },
  {
    _id: 5,
    name: "Fatima Ali",
    age: 19,
    major: "Computer Science",
    gpa: 3.8,
    contact: { email: "fatima@school.edu", phone: "555-0105" },
    courses: [
      { code: "CS101", title: "Intro to Programming", grade: "A-" },
      { code: "CS102", title: "Data Structures", grade: "B+" }
    ],
    tags: ["honors"]
  }
])
```

**Run `db.students.countDocuments()`** — you should get `5`.

**Now run `db.students.findOne({ _id: 1 })` and look carefully at the shape:**
- `contact` is an **object** — curly braces `{ }` inside a document
- `courses` is an **array of objects** — square brackets `[ ]` containing `{ }`
- `tags` is an **array of text**

---

## Part 6 — Understanding `_id`

Every document must have an `_id`, and no two documents in the same collection can share one.

In Parts 1–4 you never wrote an `_id`, so MongoDB made one for you (a long `ObjectId`). This time we chose our own: the numbers 1 to 5. That makes the rest of the lab easier to follow.

### 6.1 What happens if you reuse an `_id`?

**Run this — it is supposed to fail:**
```js
db.students.insertOne({ _id: 1, name: "Copycat" })
```

**What you should see:** an error containing `E11000 duplicate key error`.

MongoDB refused the insert. Nothing was overwritten and nothing was lost.

### 6.2 `_id` doesn't have to be a number

**Run this:**
```js
db.students.insertOne({ _id: "guest-001", name: "Visiting Student", age: 25 })
```

That works — `_id` can be text, a number, a date, almost anything. It just has to be unique.

**Now clean it up:**
```js
db.students.deleteOne({ _id: "guest-001" })
```

---

## Part 7 — CREATE, Going Deeper

### 7.1 Every write returns a result — read it!

**Run this:**
```js
const result = db.students.insertOne({
  _id: 6,
  name: "Noah Park",
  age: 20,
  major: "Biology",
  gpa: 3.1,
  contact: { email: "noah@school.edu", phone: "555-0106" },
  courses: [],
  tags: []
})

result
```

**What you should see:**
```js
{ acknowledged: true, insertedId: 6 }
```

Get into the habit of looking at this. It is how you know your command did what you expected instead of just hoping.

### 7.2 `ordered: false` — keep going after an error

By default, `insertMany` **stops** at the first document that fails. Sometimes you'd rather it insert everything it can.

**Run this:**
```js
db.students.insertMany(
  [
    { _id: 6, name: "Duplicate Person", age: 30 },
    { _id: 7, name: "Olivia Brown", age: 21, major: "History", gpa: 3.4, courses: [], tags: [] },
    { _id: 8, name: "Ethan Wright", age: 24, major: "Physics", gpa: 2.9, courses: [], tags: [] }
  ],
  { ordered: false }
)
```

You will see an error about `_id: 6` (it already exists) — but the other two went in anyway.

**Run `db.students.countDocuments()`** — you should get `8`.

**Try it yourself:** delete `_id` 7 and 8, then run the same command **without** `{ ordered: false }`. Check the count. How many got inserted this time?
```js
db.students.deleteMany({ _id: { $in: [7, 8] } })
```

---

## Part 8 — UPDATE, Going Deeper

So far you have used `$set` and `$inc`. Here is the rest of the toolbox.

### 8.1 Reading the update result properly

**Run this twice in a row:**
```js
db.students.updateOne(
  { name: "Liam Smith" },
  { $set: { gpa: 3.3 } }
)
```

The first time you get `matchedCount: 1, modifiedCount: 1`.
The second time you get `matchedCount: 1, modifiedCount: 0` — it found Liam, but his GPA was **already** 3.3, so nothing changed.

**Learn these three cases:**

| Result | What it means |
|---|---|
| `matchedCount: 0` | Your **filter** is wrong. Nothing matched — check spelling and capital letters. |
| `matchedCount: 1, modifiedCount: 0` | Found it, but the value was already what you set. |
| `matchedCount: 1, modifiedCount: 1` | It worked. |

### 8.2 `$unset` — remove a field

**Run this:**
```js
db.students.updateOne(
  { name: "Ethan Wright" },
  { $unset: { gpa: "" } }
)
```

**Check it:** `db.students.findOne({ name: "Ethan Wright" })` — the `gpa` field is gone.

The `""` is just a placeholder. MongoDB ignores it; only the field name matters.

### 8.3 `$rename` — rename a field

**Run this:**
```js
db.students.updateMany({}, { $rename: { major: "program" } })
```

**Check it:** `db.students.findOne({ _id: 1 })` — the field is now called `program`.

**Now change it back**, or the rest of the worksheet won't match:
```js
db.students.updateMany({}, { $rename: { program: "major" } })
```

### 8.4 Number operators: `$mul`, `$min`, `$max`

**Run these one at a time and check `db.students.findOne({ _id: 1 })` after each:**

```js
// $mul — multiply the current value
db.students.updateOne({ _id: 1 }, { $mul: { gpa: 1.05 } })

// $min — only change it if the new value is LOWER than the current one
db.students.updateOne({ _id: 1 }, { $min: { gpa: 4.0 } })

// $max — only change it if the new value is HIGHER than the current one
db.students.updateOne({ _id: 1 }, { $max: { gpa: 4.0 } })
```

**Question:** the `$min` line did nothing. Why? (Hint: was 4.0 lower or higher than her GPA?)

> **You may see something like `3.8850000000000002`.** That is not a bug. Computers store decimal numbers approximately, so multiplying or adding decimals can leave a long tail of digits. Every programming language does this.

### 8.5 `$currentDate` — stamp the current date and time

**Run this:**
```js
db.students.updateMany({}, { $currentDate: { updatedAt: true } })
```

**Check it:** `db.students.findOne({ _id: 1 })` — there is now an `updatedAt` field holding the exact moment you ran the command. This is how real systems track "when was this record last changed" without you typing a date by hand.

### 8.6 Changing a field *inside* an object — use dot notation

This is the single most common mistake beginners make in MongoDB. Do both versions and compare.

**First, look at Liam's contact:**
```js
db.students.findOne({ _id: 2 }).contact
```
You should see both an `email` and a `phone`.

**Now run the WRONG version:**
```js
db.students.updateOne({ _id: 2 }, { $set: { contact: { email: "new@school.edu" } } })
```

**Look again:**
```js
db.students.findOne({ _id: 2 }).contact
```

**The phone number is gone.** You replaced the entire `contact` object with a new one that only had an email.

**Now the RIGHT version** — quote the path with a dot in it:
```js
db.students.updateOne({ _id: 2 }, { $set: { "contact.phone": "555-9999" } })
```

**Look again** — the email survived and only the phone changed.

> The quotes around `"contact.phone"` are required. Without them it is a syntax error.

### 8.7 Array operators: `$push`, `$addToSet`, `$pull`, `$pop`

Wei Chen (`_id: 4`) starts with an empty `tags` array. Run these **one at a time** and check `db.students.findOne({ _id: 4 }).tags` after each one.

```js
// $push — add one item to the end
db.students.updateOne({ _id: 4 }, { $push: { tags: "athlete" } })
```
→ `["athlete"]`

```js
// $push with $each — add several items at once
db.students.updateOne({ _id: 4 }, { $push: { tags: { $each: ["dorm", "part-time"] } } })
```
→ `["athlete", "dorm", "part-time"]`

```js
// $addToSet — add ONLY if it isn't already there
db.students.updateOne({ _id: 4 }, { $addToSet: { tags: "athlete" } })
```
→ unchanged (`modifiedCount: 0`), because "athlete" is already in the list

```js
db.students.updateOne({ _id: 4 }, { $addToSet: { tags: "tutor" } })
```
→ `["athlete", "dorm", "part-time", "tutor"]`

```js
// $pull — remove every item equal to this value
db.students.updateOne({ _id: 4 }, { $pull: { tags: "dorm" } })
```
→ `["athlete", "part-time", "tutor"]`

```js
// $pop — remove the LAST item (use -1 for the first item)
db.students.updateOne({ _id: 4 }, { $pop: { tags: 1 } })
```
→ `["athlete", "part-time"]`

> **`$push` vs `$addToSet`:** `$push` will happily add the same value ten times. `$addToSet` won't add a duplicate. Use `$addToSet` for things like tags where repeats make no sense.

### 8.8 Pushing a whole object into an array

**Run this to enrol Wei Chen in a new course:**
```js
db.students.updateOne(
  { _id: 4 },
  { $push: { courses: { code: "PH250", title: "Thermodynamics", grade: null } } }
)
```

**Check it:** `db.students.findOne({ _id: 4 }).courses` — he now has 2 courses, and the new one has no grade yet.

### 8.9 The positional operator `$` — change one item inside an array

Wei Chen has two courses. You want to grade **only** PH250. The `$` in the update means *"the array item that matched my filter"*.

**Run this:**
```js
db.students.updateOne(
  { _id: 4, "courses.code": "PH250" },
  { $set: { "courses.$.grade": "A-" } }
)
```

**Check it:** `db.students.findOne({ _id: 4 }).courses` — PH250 now has grade `"A-"`, and PH150 still has `"B"`.

Notice the filter has **two** conditions: which document (`_id: 4`) *and* which array item (`"courses.code": "PH250"`). The `$` needs that second one to know which item you mean.

### 8.10 `upsert` — update it, or create it if it doesn't exist

**Run this. There is no student named Sofia Rossi yet:**
```js
db.students.updateOne(
  { name: "Sofia Rossi" },
  { $set: { age: 20, major: "Art History", gpa: 3.6 } },
  { upsert: true }
)
```

**What you should see:** `matchedCount: 0, upsertedCount: 1` and an `upsertedId`. She was **created**.

**Now run almost the same command again:**
```js
db.students.updateOne(
  { name: "Sofia Rossi" },
  { $set: { gpa: 3.65 } },
  { upsert: true }
)
```

**What you should see:** `matchedCount: 1, modifiedCount: 1`. This time she was **updated**.

`upsert: true` saves you from writing "check if it exists, then insert or update" by hand.

### 8.11 `findOneAndUpdate` — change it and get the document back

`updateOne` gives you counts. `findOneAndUpdate` gives you the actual document.

**Run this:**
```js
db.students.findOneAndUpdate(
  { name: "Maria Garcia" },
  { $inc: { age: 1 } },
  { returnDocument: "after" }
)
```
→ you get Maria's document with her **new** age.

**Now run this:**
```js
db.students.findOneAndUpdate(
  { name: "Maria Garcia" },
  { $inc: { age: -1 } },
  { returnDocument: "before" }
)
```
→ the age was changed back, but you were shown the document **as it looked before** the change.

---

## Part 9 — DELETE, Going Deeper

### 9.1 Always look before you delete

Make this a habit. Run a `find()` with your filter **first**, and only run the `deleteMany()` once you're happy with what came back.

**Step 1 — look:**
```js
db.students.find({ gpa: { $lt: 3.0 } })
```

**Step 2 — only now, delete:**
```js
db.students.deleteMany({ gpa: { $lt: 3.0 } })
```

There is no undo button in MongoDB.

### 9.2 Delete a list of values with `$in`

**Run this:**
```js
db.students.deleteMany({ _id: { $in: [7, 8] } })
```

`$in` means "match any value in this list". Much shorter than running `deleteOne` twice.

### 9.3 Read the delete result

**Run this:**
```js
db.students.deleteMany({ major: "Art History" })
```

**What you should see:** `deletedCount: 1` (that's Sofia Rossi).

If you ever see `deletedCount: 0`, your filter matched nothing — check it before assuming the delete "didn't work".

### 9.4 `findOneAndDelete` — see what you deleted

**Run this:**
```js
db.students.findOneAndDelete({ name: "Noah Park" })
```

It returns the **whole document** it removed. Copy it somewhere if you might need to put it back.

### 9.5 Deleting a *field* is not the same as deleting a *document*

```js
// Removes ONE FIELD. The document stays.
db.students.updateOne({ _id: 1 }, { $unset: { updatedAt: "" } })

// Removes the WHOLE DOCUMENT.
db.students.deleteOne({ _id: 1 })
```

**Run the first one only.** Then check that Aisha is still there:
```js
db.students.findOne({ _id: 1 })
```

### 9.6 `drop()` vs `dropDatabase()`

```js
// Deletes the collection and everything in it
db.students.drop()

// Deletes the ENTIRE database and every collection in it
db.dropDatabase()
```

**Do not run either of these right now.** You need your data for the exercises. And if your class shares a cluster, `dropDatabase()` could delete a classmate's work.

---

## Part 10 — `bulkWrite`: Many Operations in One Command

`bulkWrite` lets you insert, update and delete in a single command. Your database is in the cloud, so one trip across the internet is much faster than four.

**Run this:**
```js
db.students.bulkWrite([
  { insertOne: { document: { _id: 10, name: "Hana Sato", age: 20, major: "Design", gpa: 3.6, tags: [] } } },
  { updateOne: { filter: { _id: 2 }, update: { $set: { gpa: 3.35 } } } },
  { updateMany: { filter: { major: "Computer Science" }, update: { $addToSet: { tags: "cs-club" } } } },
  { deleteOne: { filter: { _id: 10 } } }
])
```

**What you should see:** one result object containing `insertedCount: 1`, `modifiedCount`, and `deletedCount: 1`.

Notice that Hana Sato was inserted and then deleted by the same command — the operations run in the order you listed them.

---

## Part 11 — Exercises: Set A (Basics)

**Before you start, reset your data.** Run this exact block:

```js
use school
db.students.drop()
db.students.insertMany([
  { name: "Aisha Khan",   age: 20, major: "Computer Science", gpa: 3.7 },
  { name: "Liam Smith",   age: 22, major: "Mathematics",      gpa: 3.2 },
  { name: "Maria Garcia", age: 21, major: "Biology",          gpa: 3.9 },
  { name: "Wei Chen",     age: 23, major: "Physics",          gpa: 3.5 },
  { name: "Fatima Ali",   age: 19, major: "Computer Science", gpa: 3.8 }
])
```

Confirm with `db.students.countDocuments()` → **5**

Work through the exercises in order. Each one builds on the last, and each tells you what to check.

---

**A1.** Insert **this exact student** using `insertOne`:

| name | age | major | gpa |
|---|---|---|---|
| Noah Park | 20 | History | 3.1 |

*Check:* `db.students.countDocuments()` → **6**

---

**A2.** Insert **these two students in a single command** using `insertMany`:

| name | age | major | gpa |
|---|---|---|---|
| Olivia Brown | 21 | History | 3.4 |
| Ethan Wright | 24 | Physics | 2.9 |

*Check:* `db.students.countDocuments()` → **8**

---

**A3.** Change **Fatima Ali's** `major` to `"Data Science"`.

*Check:* the result shows `matchedCount: 1, modifiedCount: 1`

---

**A4.** Add the field `graduated: false` to **every** student in one command.

*Check:* `matchedCount: 8, modifiedCount: 8`

---

**A5.** Add the field `lab: true` to **every student whose major is `"Biology"`** in one command.

*Check:* `matchedCount: 1, modifiedCount: 1` (only Maria Garcia)

---

**A6.** Add `1` to **everyone's** `age` using `$inc`.

*Check:* run `db.students.find()`. Ages should now be:

| name | age |
|---|---|
| Aisha Khan | 21 |
| Liam Smith | 23 |
| Maria Garcia | 22 |
| Wei Chen | 24 |
| Fatima Ali | 20 |
| Noah Park | 21 |
| Olivia Brown | 22 |
| Ethan Wright | 25 |

---

**A7.** Use `replaceOne` to replace **Ethan Wright** with **exactly this document**:

```js
{ name: "Ethan Wright", age: 25, major: "Chemistry" }
```

*Check:* `db.students.findOne({ name: "Ethan Wright" })`

**Write down your answer:** which fields did Ethan have before that he does **not** have now? Why?

---

**A8.** Delete **Noah Park** using `deleteOne`.

*Check:* `deletedCount: 1`, and `db.students.countDocuments()` → **7**

---

**A9.** Delete **every student older than 23** in one command. (Hint: `$gt`)

*Check:* `deletedCount: 2` (Wei Chen and Ethan Wright), and `countDocuments()` → **5**

---

**A10.** Empty the collection with `deleteMany({})`, then check the count. Then remove the collection completely with `drop()`.

*Check:* after `deleteMany({})` the count is **0** but the collection still shows in Compass. After `drop()` it disappears from Compass entirely.

**Write down your answer:** in one sentence, what is the difference between `deleteMany({})` and `drop()`?

---

## Part 12 — Exercises: Set B (Going Deeper)

**Before you start, re-run the whole seed block from Part 5.**

Confirm with `db.students.countDocuments()` → **5**

---

**B1.** Insert **this exact document** using `insertOne`:

```js
{
  _id: 6,
  name: "Noah Park",
  age: 20,
  major: "History",
  gpa: 3.1,
  contact: { email: "noah@school.edu", phone: "555-0106" },
  courses: [
    { code: "HI101", title: "World History", grade: "B+" },
    { code: "HI210", title: "Modern Europe", grade: "A-" }
  ],
  tags: []
}
```

*Check:* the result shows `insertedId: 6`

---

**B2.** Insert **these three documents in one command with `{ ordered: false }`**, in exactly this order:

```js
{ _id: 7, name: "Olivia Brown", age: 21, major: "History", gpa: 3.4, courses: [], tags: [] }
{ _id: 1, name: "Duplicate Person", age: 30 }
{ _id: 8, name: "Ethan Wright", age: 24, major: "Physics", gpa: 2.9, courses: [], tags: [] }
```

*Check:* you get an `E11000 duplicate key error` for `_id: 1`, but `db.students.countDocuments()` → **8**

**Write down your answer:** how many of the three were actually inserted, and which one failed?

---

**B3.** Change **only Aisha Khan's** (`_id: 1`) email to `"a.khan@school.edu"`. Her phone number must stay exactly as it is.

*Check:* `db.students.findOne({ _id: 1 }).contact` → `{ email: "a.khan@school.edu", phone: "555-0101" }`

If the phone disappeared, you used the wrong form. Re-run the Part 5 seed and try again with dot notation.

---

**B4.** Add the tag `"honors"` to **Wei Chen** (`_id: 4`), using the operator that will not create a duplicate. Then **run your exact command a second time**.

*Check:* first run → `modifiedCount: 1`. Second run → `modifiedCount: 0`. Tags → `["honors"]`

---

**B5.** Add **this exact course** to **Liam Smith** (`_id: 2`):

```js
{ code: "MA210", title: "Linear Algebra", grade: null }
```

*Check:* `db.students.findOne({ _id: 2 }).courses` has 2 items

---

**B6.** Now set the grade of Liam's **MA210** course to `"A"` — without touching his MA110 grade. Use the positional `$` operator.

*Check:* `db.students.findOne({ _id: 2 }).courses` → MA110 still `"A-"`, MA210 now `"A"`

---

**B7.** Remove the `tags` field completely from **Maria Garcia** (`_id: 3`).

*Check:* `db.students.findOne({ _id: 3 })` has no `tags` field at all (not an empty array — no field)

---

**B8.** Add a field called `lastReviewed` holding the current date to **every student whose major is `"Computer Science"`**.

*Check:* `matchedCount: 2, modifiedCount: 2`, and `db.students.findOne({ _id: 1 }).lastReviewed` shows today's date and time

---

**B9.** Using `upsert: true`, set `major: "Music"` and `age: 22` for a student named **"Chris Dubois"**, who does not exist yet.

*Check:* result shows `matchedCount: 0` and an `upsertedId`. Count → **9**

Now run the **same command again**. *Check:* this time `matchedCount: 1`, and the count is still **9**.

---

**B10.** Use `findOneAndUpdate` to add `1` to **Fatima Ali's** age and show you the document **after** the change.

*Check:* the document printed shows `age: 20`

---

**B11.** First **look at** every student whose `courses` array is empty, using:
```js
db.students.find({ courses: { $size: 0 } })
```
Then delete exactly those students.

*Check:* `deletedCount: 2` (Olivia Brown and Ethan Wright)

---

**B12.** Delete the students with `_id` **2** and **4** in a **single** command using `$in`.

*Check:* `deletedCount: 2`

---

**B13.** Use `findOneAndDelete` to remove **Chris Dubois**, and read the document it returns.

*Check:* the returned document has `major: "Music"`

---

**B14.** Count the documents left.

*Check:* `db.students.countDocuments()` → **4**

**Write down your answer:** list the names of the 4 students still in the collection.

---

## Part 13 — Mini Project: A Library

Build this yourself. You will not be told which command to use — decide that from the cheat sheet in Part 14.

Work in the **same `school` database**, but in a **new collection called `books`**.

---

**Step 1.** Insert **these 5 books** in one command. Copy the data exactly, including the misspelled author on book 4 — you'll fix it later.

```js
{ _id: 1, title: "Dune",         author: "Frank Herbert",   year: 1965, available: true, borrowers: [] }
{ _id: 2, title: "Neuromancer",  author: "William Gibson",  year: 1984, available: true, borrowers: [] }
{ _id: 3, title: "The Hobbit",   author: "J.R.R. Tolkien",  year: 1937, available: true, borrowers: [] }
{ _id: 4, title: "Life of Pi",   author: "Yan Martell",     year: 2001, available: true, borrowers: [] }
{ _id: 5, title: "The Road",     author: "Cormac McCarthy", year: 2006, available: true, borrowers: [] }
```

*Check:* `db.books.countDocuments()` → **5**

---

**Step 2.** Add a `genres` array to each book. Use exactly these values (one command per book is fine):

| _id | title | genres |
|---|---|---|
| 1 | Dune | `["Science Fiction", "Adventure"]` |
| 2 | Neuromancer | `["Science Fiction", "Cyberpunk"]` |
| 3 | The Hobbit | `["Fantasy", "Adventure"]` |
| 4 | Life of Pi | `["Adventure", "Drama"]` |
| 5 | The Road | `["Drama", "Post-Apocalyptic"]` |

*Check:* `db.books.findOne({ _id: 3 }).genres` → `["Fantasy", "Adventure"]`

---

**Step 3.** Someone borrows **Dune** (`_id: 1`). In **one single command**, do both of these:
- add `{ name: "Aisha Khan", dueDate: "2026-09-01" }` to its `borrowers` array
- set `available` to `false`

*Check:* `db.books.findOne({ _id: 1 })` → `available: false` and one item in `borrowers`

---

**Step 4.** Add the tag `"classic"` to every book published **before the year 2000**. Put it in a `tags` array, and use the operator that prevents duplicates. (The `tags` field doesn't exist yet — MongoDB will create it.)

*Check:* `modifiedCount: 3` (Dune, Neuromancer, The Hobbit)

---

**Step 5.** The library buys a second copy of **The Hobbit** (`_id: 3`). Use `$inc` to add `1` to a field called `copies`, even though that field does not exist yet.

*Check:* `db.books.findOne({ _id: 3 }).copies` → **1**

**Write down your answer:** the field didn't exist. What did `$inc` do, and what did it start from?

---

**Step 6.** Fix the misspelled author on **Life of Pi** (`_id: 4`). It should be `"Yann Martel"`. Change **only** the author field.

*Check:* `db.books.findOne({ _id: 4 })` → author is correct and `year` is still `2001`

---

**Step 7.** Remove the `borrowers` field entirely from every book where `available` is `true`.

*Check:* `modifiedCount: 4` (every book except Dune)

---

**Step 8.** **The Road** (`_id: 5`) has been lost. First **look at it**, then delete it in a way that shows you the document you removed.

*Check:* the command returns the full "The Road" document, and `db.books.countDocuments()` → **4**

---

**Step 9.** Print the final count and all remaining books. Then open the `books` collection in Compass's **Documents** tab and confirm it matches what the shell showed you.

*Check:* **4** books: Dune, Neuromancer, The Hobbit, Life of Pi

---

**Stretch (optional).** Redo Steps 3, 4 and 8 as a **single** `bulkWrite` command. Reset first by dropping `books` and re-running Steps 1 and 2.

---

## Part 14 — Cheat Sheet

### Create

| What you want | Command |
|---|---|
| Create / switch database | `use dbName` |
| Insert one document | `db.coll.insertOne({...})` |
| Insert many documents | `db.coll.insertMany([{...}, {...}])` |
| Insert many, don't stop on error | `db.coll.insertMany([...], { ordered: false })` |

### Update

| What you want | Command |
|---|---|
| Change the first match | `db.coll.updateOne({filter}, {$set:{...}})` |
| Change every match | `db.coll.updateMany({filter}, {$set:{...}})` |
| Change it, or create it if missing | `db.coll.updateOne({filter}, {$set:{...}}, { upsert: true })` |
| Change it and get the document back | `db.coll.findOneAndUpdate({filter}, {update}, { returnDocument: "after" })` |
| Replace the whole document | `db.coll.replaceOne({filter}, {newDoc})` |

### Delete

| What you want | Command |
|---|---|
| Delete the first match | `db.coll.deleteOne({filter})` |
| Delete every match | `db.coll.deleteMany({filter})` |
| Delete it and get the document back | `db.coll.findOneAndDelete({filter})` |
| Empty the collection, keep it | `db.coll.deleteMany({})` |
| Delete the collection itself | `db.coll.drop()` |

### Mixed / checking your work

| What you want | Command |
|---|---|
| Many operations in one command | `db.coll.bulkWrite([...])` |
| Count documents | `db.coll.countDocuments()` |
| Peek at the data | `db.coll.find()` / `db.coll.findOne()` |

> Searching properly — filters, projections, sorting, limits — is the **read lab**, not this one.

### Update operators

| Operator | What it does | Example |
|---|---|---|
| `$set` | Set a field, or add it if missing | `{ $set: { gpa: 3.9 } }` |
| `$unset` | Remove a field | `{ $unset: { gpa: "" } }` |
| `$rename` | Rename a field | `{ $rename: { major: "program" } }` |
| `$inc` | Add to a number (use a negative to subtract) | `{ $inc: { age: 1 } }` |
| `$mul` | Multiply a number | `{ $mul: { gpa: 1.05 } }` |
| `$min` / `$max` | Change it only if lower / higher | `{ $max: { gpa: 4.0 } }` |
| `$currentDate` | Store the current date and time | `{ $currentDate: { updatedAt: true } }` |
| `$push` | Add to an array (duplicates allowed) | `{ $push: { tags: "honors" } }` |
| `$push` + `$each` | Add several items to an array | `{ $push: { tags: { $each: ["a","b"] } } }` |
| `$addToSet` | Add to an array, no duplicates | `{ $addToSet: { tags: "honors" } }` |
| `$pull` | Remove matching items from an array | `{ $pull: { tags: "honors" } }` |
| `$pop` | Remove the last (`1`) or first (`-1`) item | `{ $pop: { tags: 1 } }` |
| `"a.b"` | Reach a field inside an object | `{ $set: { "contact.phone": "555-0000" } }` |
| `"field.$"` | Change the array item that matched | `{ $set: { "courses.$.grade": "A" } }` |

### Filter operators you'll need in this lab

| Operator | Meaning | Example |
|---|---|---|
| `$gt` / `$gte` | greater than / or equal | `{ age: { $gt: 23 } }` |
| `$lt` / `$lte` | less than / or equal | `{ gpa: { $lt: 3.0 } }` |
| `$in` | matches any value in a list | `{ _id: { $in: [7, 8] } }` |
| `$size` | array has exactly this many items | `{ courses: { $size: 0 } }` |
| `{}` | matches every document | `db.coll.deleteMany({})` |

---

## Part 15 — Troubleshooting

### Connection problems

| Problem | Fix |
|---|---|
| `connection timed out` / can't connect | Your IP isn't allowed. Atlas → **Network Access** → **Add Current IP Address**. Your IP also changes when you switch Wi-Fi. |
| `bad auth: Authentication failed` | Wrong username or password in the connection string. Check Atlas → **Database Access**. If your password has symbols like `@` or `/`, make a new user with a simple password. |
| `not authorized on school to execute command` | Your database user doesn't have write permission. Atlas → **Database Access** → edit the user → **Read and write to any database**. |

### Command problems

| Error message | What went wrong | Fix |
|---|---|---|
| `E11000 duplicate key error` | That `_id` already exists | Use a different `_id`, or update the existing document instead |
| `the update operation document must contain atomic operators` | You forgot the `$` operator | `updateOne({...}, { gpa: 4.0 })` → `updateOne({...}, { $set: { gpa: 4.0 } })` |
| `Performing an update on the path '_id' would modify the immutable field '_id'` | You tried to change an `_id` | You can't. Delete the document and insert a new one |
| `TypeError: db.students.insertone is not a function` | Typo — capital letters matter | It's `insertOne`, not `insertone` |
| `SyntaxError: Unexpected token` | A missing `,` `}` or `]` | Count your brackets. The shell shows you roughly where it gave up |
| `matchedCount: 0` (not an error) | Nothing matched your filter | Check spelling and capitals — `"biology"` is not `"Biology"` |
| `deletedCount: 0` (not an error) | Nothing matched your filter | Same as above. Run the filter as a `find()` first to see |

### Mistakes to watch out for

- **Forgetting `use school`.** If you skip it, you write into the wrong database. Run `db` on its own at any time to see which database you're in.
- **`updateOne` when you meant `updateMany`.** Only the first match changes, and the result quietly says `modifiedCount: 1`.
- **`replaceOne` when you meant `updateOne`.** `replaceOne` deletes every field you didn't list.
- **Replacing an object instead of using dot notation.** Re-read Part 8.6 — this silently destroys data.
- **Forgetting quotes on dotted keys.** `"contact.phone"` needs quotes; `contact.phone` is a syntax error.
- **Running `deleteMany({})` by accident.** The empty `{}` means everything.
- **Assuming a command worked.** Read the result object every single time.

### Starting over

If your data gets into a state you can't untangle, that is completely fine. Re-run the seed block from **Part 5** (for Set B) or the reset block at the top of **Part 11** (for Set A). Both drop the collection first, so they are always safe to run again.
