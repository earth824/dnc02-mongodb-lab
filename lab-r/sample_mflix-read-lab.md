# MongoDB Lab: Reading Data (R)

### Student Worksheet

**What you need:** a MongoDB Atlas account (free tier) with the **sample dataset** loaded, and MongoDB Compass installed. You will type every command in Compass's built-in **`>_ mongosh`** shell.

**What you will learn:**
- How to **find** documents with `find()` and `findOne()`
- How to **filter** results with query operators
- How to search **inside arrays** and **inside nested objects**
- How to choose which fields come back (**projection**), and how to **sort**, **limit** and **count**
- How to work with real, messy data where not every document has the same fields
- How to **summarise** data with the aggregation pipeline (totals, averages, "how many per genre")
- How to **join two collections** with `$lookup`

**How to use this worksheet:** Parts 1–8 are the basics — do these first. Parts 9–13 go deeper. Then do the exercises in Parts 14–16. Type the commands yourself instead of copy-pasting; you will remember them much better.

> **Before you start:** in Atlas, open the **"..."** menu on your cluster and click **Load Sample Dataset**. It takes a few minutes. Then connect Compass to your cluster and open the **`>_ mongosh`** tab at the bottom of the window.

> **Nothing in this lab changes your data.** Every command here only reads. You can run them as many times as you like, in any order, and you can never break anything. (Creating, updating and deleting is the other lab.)

---

## Part 1 — Explore What's in the Database

Before you can query data, you need to know what's there.

### 1.1 Switch to the database

**Run this:**
```js
use sample_mflix
```

**What you should see:**
```
switched to db sample_mflix
```

### 1.2 What collections exist?

**Run this:**
```js
show collections
```

**What you should see:** a list including `movies`, `comments`, `users`, `theaters` and `sessions`.

### 1.3 How much data is in here?

**Run this:**
```js
db.movies.countDocuments()
```

**Write down your answer:** how many movies are there? (It's over 20,000 — this is real data, not five made-up rows.)

### 1.4 What does one document look like?

**Run this:**
```js
db.movies.findOne()
```

Take a full minute to read the output. Find these five things:

| Look for | What it is |
|---|---|
| `title`, `year`, `rated` | plain text and number fields |
| `genres`, `cast`, `directors` | **arrays** — square brackets `[ ]` |
| `imdb` | an **object** — curly braces `{ }` with `rating`, `votes`, `id` inside |
| `awards` | another object, with `wins` and `nominations` inside |
| `tomatoes` | an object containing *more* objects |

### 1.5 What values does a field actually hold?

`distinct` shows you every different value a field has.

**Run this:**
```js
db.movies.distinct("rated")
```

**What you should see:** a list like `["G", "PG", "PG-13", "R", "UNRATED", ...]`.

**Run this too:**
```js
db.movies.distinct("genres")
```

Now you know exactly which genre names you're allowed to search for. Use this whenever a filter returns nothing and you suspect you guessed a value wrong.

> **Important:** not every movie has every field. Some have no `rated`, some have no `imdb.rating`. Real data is messy — that's the main thing this dataset is here to teach you.

---

## Part 2 — `find()` and `findOne()`

### 2.1 `find()` returns many documents

**Run this:**
```js
db.movies.find().limit(5)
```

**What you should see:** 5 full movie documents.

> **Always use `.limit()` while exploring.** Without it, `find()` returns a cursor over 20,000+ documents. mongosh shows you the first 20 and prints `Type "it" for more` — type `it` and press Enter to see the next batch.

### 2.2 `findOne()` returns exactly one document

**Run this:**
```js
db.movies.findOne({ title: "The Godfather" })
```

**What you should see:** one document (not a list), or `null` if no movie has that exact title.

**Remember the difference:**

| Method | Gives you | Use it when |
|---|---|---|
| `find()` | a cursor over many documents | you expect several results |
| `findOne()` | a single document, or `null` | you expect one, or just want to peek at the shape |

### 2.3 Filters are case-sensitive and exact

**Run both of these:**
```js
db.movies.findOne({ title: "The Godfather" })
db.movies.findOne({ title: "the godfather" })
```

The second returns `null`. `"the godfather"` is not the same text as `"The Godfather"`.

**Write down your answer:** if a filter returns nothing, what are the first two things you should check?

---

## Part 3 — Filtering with Query Operators

A filter is an object. Everything you put inside it must match.

### 3.1 Exact match

**Run this:**
```js
db.movies.find({ year: 1999 }).limit(5)
```

### 3.2 Comparison: `$gt`, `$gte`, `$lt`, `$lte`

**Run this:**
```js
// Movies released after 2010
db.movies.find({ year: { $gt: 2010 } }).limit(5)
```

**And this:**
```js
// Movies released in 2010 or later
db.movies.find({ year: { $gte: 2010 } }).limit(5)
```

**Learn the four:**

| Operator | Meaning |
|---|---|
| `$gt` | greater than |
| `$gte` | greater than **or equal to** |
| `$lt` | less than |
| `$lte` | less than **or equal to** |

### 3.3 A range — two operators on one field

**Run this:**
```js
// Movies from the 1990s
db.movies.find({ year: { $gte: 1990, $lt: 2000 } }).limit(5)
```

Both conditions apply to `year` at the same time.

### 3.4 `$ne` — not equal

**Run this:**
```js
db.movies.find({ rated: { $ne: "R" } }).limit(5)
```

> **Careful:** `$ne: "R"` also matches movies with **no `rated` field at all**. A missing field is not equal to `"R"`, so MongoDB includes it.

### 3.5 `$in` and `$nin` — match any value in a list

**Run this:**
```js
db.movies.find({ rated: { $in: ["G", "PG"] } }).limit(5)
```

**And this:**
```js
db.movies.find({ rated: { $nin: ["R", "PG-13"] } }).limit(5)
```

`$in` saves you from writing a long `$or`.

---

## Part 4 — Combining Conditions

### 4.1 AND is the default

Put two fields in the same filter and **both** must match. There is no `$and` needed.

**Run this:**
```js
db.movies.find({ year: 1999, rated: "R" }).limit(5)
```

### 4.2 `$or` — at least one condition must match

**Run this:**
```js
db.movies.find({
  $or: [
    { year: { $lt: 1930 } },
    { year: { $gt: 2015 } }
  ]
}).limit(5)
```

Note the shape: `$or` takes an **array of filters**.

### 4.3 Mixing AND with OR

Everything at the top level is AND-ed together, so this reads as *"a Comedy, AND (rated G or PG)"*:

**Run this:**
```js
db.movies.find({
  genres: "Comedy",
  $or: [{ rated: "G" }, { rated: "PG" }]
}).limit(5)
```

### 4.4 A real filter with several conditions

**Run this:**
```js
// Comedies from after 2010 with an IMDb rating above 7
db.movies.find({
  genres: "Comedy",
  year: { $gt: 2010 },
  "imdb.rating": { $gt: 7 }
}).limit(5)
```

**Write down your answer:** why does `"imdb.rating"` need quotation marks, but `year` does not?

---

## Part 5 — Searching Text with `$regex`

Exact match only finds exact text. `$regex` finds text *containing* something.

### 5.1 Contains

**Run this:**
```js
db.movies.find({ title: { $regex: "love" } }).limit(5)
```

This misses "Love Story" — the capital L doesn't match.

### 5.2 Ignore upper/lower case with `$options: "i"`

**Run this:**
```js
db.movies.find({ title: { $regex: "love", $options: "i" } }).limit(5)
```

Now both "love" and "Love" match. **Use `$options: "i"` almost every time.**

### 5.3 Anchors: starts with `^`, ends with `$`

**Run this:**
```js
// Titles that START with "The"
db.movies.find({ title: { $regex: "^The ", $options: "i" } }).limit(5)
```

**And this:**
```js
// Titles that END with "Man"
db.movies.find({ title: { $regex: "Man$", $options: "i" } }).limit(5)
```

### 5.4 Searching a longer text field

**Run this:**
```js
db.movies.find({ plot: { $regex: "war", $options: "i" } }).limit(5)
```

> `$regex` has to check every document one by one, so it is slow on 20,000 movies. It's fine for learning; real apps use a text index instead.

---

## Part 6 — Projection: Choosing Which Fields Come Back

A full movie document is huge. Projection is the **second argument** to `find()`.

### 6.1 Include only the fields you want (`1`)

**Run this:**
```js
db.movies.find({ year: 1999 }, { title: 1, year: 1 }).limit(5)
```

**What you should see:** just `_id`, `title` and `year`. `_id` always comes back unless you say otherwise.

### 6.2 Hide `_id` with `_id: 0`

**Run this:**
```js
db.movies.find({ year: 1999 }, { title: 1, year: 1, _id: 0 }).limit(5)
```

### 6.3 Exclude fields instead (`0`)

**Run this:**
```js
db.movies.find({ year: 1999 }, { plot: 0, fullplot: 0, tomatoes: 0 }).limit(2)
```

> **Rule:** you can list fields to **include** (`1`) or to **exclude** (`0`), but not both in one projection. The only exception is `_id: 0`, which you may add to an include-list.

### 6.4 Projecting a nested field

**Run this:**
```js
db.movies.find(
  { year: 1999 },
  { title: 1, "imdb.rating": 1, _id: 0 }
).limit(5)
```

**What you should see:** each result has `title` and an `imdb` object containing only `rating`.

---

## Part 7 — Sorting, Limiting and Skipping

These are **chained on the end** of `find()`, in this order: `.sort()` → `.skip()` → `.limit()`.

### 7.1 Sort

`1` means ascending (A→Z, small→large). `-1` means descending.

**Run this:**
```js
// Highest rated movies first
db.movies.find(
  { "imdb.rating": { $exists: true } },
  { title: 1, "imdb.rating": 1, _id: 0 }
).sort({ "imdb.rating": -1 }).limit(5)
```

**And this:**
```js
// Oldest movies first
db.movies.find({}, { title: 1, year: 1, _id: 0 })
  .sort({ year: 1 })
  .limit(5)
```

### 7.2 Sort by two fields

**Run this:**
```js
// Newest first; where the year is the same, sort titles A-Z
db.movies.find({}, { title: 1, year: 1, _id: 0 })
  .sort({ year: -1, title: 1 })
  .limit(10)
```

### 7.3 `skip()` — paging through results

**Run this:**
```js
// Results 1-5
db.movies.find({ year: 1999 }, { title: 1, _id: 0 }).sort({ title: 1 }).limit(5)
```

**Then this:**
```js
// Results 6-10
db.movies.find({ year: 1999 }, { title: 1, _id: 0 }).sort({ title: 1 }).skip(5).limit(5)
```

That is exactly how "page 2" works on a website.

> **Always `sort()` when you `skip()`.** Without a sort, MongoDB makes no promise about the order, so page 2 could repeat rows from page 1.

---

## Part 8 — Counting

### 8.1 Count matching documents

**Run this:**
```js
db.movies.countDocuments({ genres: "Comedy" })
```

**And this:**
```js
db.movies.countDocuments({ year: { $gte: 1990, $lt: 2000 } })
```

**Write down your answer:** how many movies were released in the 1990s?

### 8.2 Count everything

**Run this:**
```js
db.movies.countDocuments()
```

> `countDocuments()` takes the **same filter** as `find()`. If you can write the `find()`, you can count it — just swap the method name and drop the `.limit()`.

---

# Going Deeper

---

## Part 9 — Searching Inside Arrays

`genres`, `cast`, `directors`, `countries` and `languages` are all arrays. MongoDB makes these surprisingly easy.

### 9.1 "The array contains this value"

**Run this:**
```js
db.movies.find({ genres: "Comedy" }).limit(5)
```

You wrote it exactly as if `genres` were a single value — but it's an array. MongoDB automatically checks **every item** in the array.

**Run this too:**
```js
db.movies.find({ cast: "Tom Hanks" }, { title: 1, year: 1, _id: 0 }).limit(5)
```

### 9.2 `$all` — must contain *all* of these

**Run this:**
```js
// Movies that are BOTH Comedy and Romance
db.movies.find({ genres: { $all: ["Comedy", "Romance"] } }, { title: 1, genres: 1, _id: 0 }).limit(5)
```

**Compare it with this:**
```js
// Movies that are Comedy OR Romance
db.movies.find({ genres: { $in: ["Comedy", "Romance"] } }, { title: 1, genres: 1, _id: 0 }).limit(5)
```

**Write down your answer:** in one sentence, what is the difference between `$all` and `$in` on an array?

### 9.3 `$size` — the array has exactly this many items

**Run this:**
```js
// Movies with exactly one genre
db.movies.find({ genres: { $size: 1 } }, { title: 1, genres: 1, _id: 0 }).limit(5)
```

> `$size` needs an **exact** number. There is no "arrays longer than 3" version of it.

### 9.4 The same rules work on every array field

`genres` is not special — `countries`, `languages`, `cast` and `directors` all behave the same way.

**Run this:**
```js
// Films made by the USA and France together
db.movies.find(
  { countries: { $all: ["USA", "France"] } },
  { title: 1, countries: 1, _id: 0 }
).limit(5)
```

**And this:**
```js
// Films in either Japanese or Korean
db.movies.find(
  { languages: { $in: ["Japanese", "Korean"] } },
  { title: 1, languages: 1, _id: 0 }
).limit(5)
```

---

## Part 10 — Nested Fields and Missing Fields

### 10.1 Dot notation reaches inside objects

**Run this:**
```js
db.movies.find({ "imdb.rating": { $gte: 8.5 } }, { title: 1, "imdb.rating": 1, _id: 0 }).limit(5)
```

**And this:**
```js
db.movies.find({ "awards.wins": { $gt: 20 } }, { title: 1, awards: 1, _id: 0 }).limit(5)
```

The quotes are **required** whenever a key contains a dot.

### 10.2 `$exists` — does this document even have the field?

Real data is incomplete. This is how you deal with it.

**Run this:**
```js
// Movies that HAVE an IMDb rating
db.movies.countDocuments({ "imdb.rating": { $exists: true } })
```

**And this:**
```js
// Movies with NO rated field at all
db.movies.countDocuments({ rated: { $exists: false } })
```

**Write down your answer:** how many movies have no `rated` field?

### 10.3 Why this matters when sorting

**Run this:**
```js
// Lowest rated movies... or is it?
db.movies.find({}, { title: 1, "imdb.rating": 1, _id: 0 }).sort({ "imdb.rating": 1 }).limit(5)
```

**Now run this:**
```js
db.movies.find(
  { "imdb.rating": { $exists: true, $ne: "" } },
  { title: 1, "imdb.rating": 1, _id: 0 }
).sort({ "imdb.rating": 1 }).limit(5)
```

**Write down your answer:** the first version put strange results at the top. Why? What did adding `$exists: true` fix?

---

## Part 11 — Connecting Two Collections

MongoDB does not have SQL-style joins in `find()`. You do it in two steps: get an id, then use it.

### 11.1 Look at the other collections first

**Run these:**
```js
db.comments.findOne()
db.theaters.findOne()
db.users.findOne()
```

Notice that a `comments` document has a `movie_id` field. That is the `_id` of a document over in `movies`.

### 11.2 Step 1 — get the id. Step 2 — use it.

**Run this:**
```js
const movie = db.movies.findOne({ title: "The Godfather" })
movie._id
```

**Then this:**
```js
db.comments.find({ movie_id: movie._id }, { name: 1, text: 1, _id: 0 }).limit(5)
```

**And count them:**
```js
db.comments.countDocuments({ movie_id: movie._id })
```

> `const movie = ...` just stores the result in a variable so you can reuse it. If you get `SyntaxError: Identifier 'movie' has already been declared`, pick a different name or press the up-arrow and re-run the whole thing in one go.

### 11.3 Deeply nested data: theaters

**Run this:**
```js
db.theaters.findOne()
```

Look at how deep the address is: `location` → `address` → `city`.

**Run this:**
```js
db.theaters.find({ "location.address.state": "CA" }, { "location.address": 1, _id: 0 }).limit(5)
```

**And count them:**
```js
db.theaters.countDocuments({ "location.address.state": "TX" })
```

---

## Part 12 — The Aggregation Pipeline

`find()` answers **"which documents match?"**

It cannot answer **"how many movies per genre?"** or **"what is the average rating each year?"** For questions like those you need `aggregate()`.

### 12.1 What a pipeline is

A pipeline is an **array of stages**. Documents flow in at the top, each stage changes them, and what comes out of the last stage is your result.

```
all documents  →  [ $match ]  →  [ $group ]  →  [ $sort ]  →  your result
```

Each stage is its own `{ }` inside the array, and the order you write them in is the order they run.

### 12.2 `$match` — the same thing as a `find()` filter

**Run this:**
```js
db.movies.aggregate([
  { $match: { year: 1999 } },
  { $limit: 5 }
])
```

That is exactly `db.movies.find({ year: 1999 }).limit(5)`, written as a pipeline. Everything you learned about filters in Parts 3–5 works inside `$match` unchanged.

### 12.3 `$project` — the same thing as a projection

**Run this:**
```js
db.movies.aggregate([
  { $match: { genres: "Comedy" } },
  { $project: { title: 1, year: 1, _id: 0 } },
  { $limit: 5 }
])
```

So far the pipeline has done nothing new. Now for the part that `find()` cannot do.

### 12.4 `$group` — the reason aggregation exists

**Run this:**
```js
db.movies.aggregate([
  { $group: { _id: "$rated", count: { $sum: 1 } } }
])
```

**What you should see:** one row per rating value — `{ _id: "R", count: ... }`, `{ _id: "PG", count: ... }`, and so on.

**Read `$group` like this:**

| Piece | Meaning |
|---|---|
| `_id: "$rated"` | **what to group by**. Here: one output row per different `rated` value. |
| `"$rated"` | the **`$` prefix** means "the value of that field", not the text `"rated"`. |
| `count: { $sum: 1 }` | add `1` for every document in the group — in other words, count them. |

> **The `$` prefix is the thing beginners forget.** `"$rated"` means *the value of the field*. `"rated"` without the `$` is just a piece of text.

### 12.5 Sort the groups

Group results come out in no particular order, so add a `$sort`.

**Run this:**
```js
db.movies.aggregate([
  { $group: { _id: "$rated", count: { $sum: 1 } } },
  { $sort: { count: -1 } },
  { $limit: 5 }
])
```

**Write down your answer:** which rating is the most common in the collection?

### 12.6 `$avg`, `$min`, `$max` — other things you can do per group

**Run this:**
```js
db.movies.aggregate([
  { $match: { year: { $gte: 2010 }, "imdb.rating": { $exists: true } } },
  { $group: {
      _id: "$year",
      averageRating: { $avg: "$imdb.rating" },
      bestRating: { $max: "$imdb.rating" },
      howMany: { $sum: 1 }
  } },
  { $sort: { _id: 1 } }
])
```

**What you should see:** one row per year from 2010 onward, with that year's average rating, best rating, and movie count.

Notice `$match` comes **first**. You filter down to the documents you care about, *then* group them.

**The main accumulators:**

| Accumulator | What it does |
|---|---|
| `{ $sum: 1 }` | count the documents in the group |
| `{ $sum: "$field" }` | add up that field's values |
| `{ $avg: "$field" }` | average |
| `{ $min: "$field" }` / `{ $max: "$field" }` | smallest / largest |
| `{ $push: "$field" }` | collect every value into an array |

### 12.7 `$unwind` — one row per array item

Try counting movies per genre with what you know so far:

**Run this:**
```js
db.movies.aggregate([
  { $group: { _id: "$genres", count: { $sum: 1 } } },
  { $limit: 5 }
])
```

**What you should see:** the `_id` values are whole **arrays** like `["Action", "Adventure", "Sci-Fi"]`. That's not what you wanted — it grouped by the exact combination of genres.

`$unwind` fixes this. It splits one document with a 3-item array into **3 copies**, each with a single value.

**Run this:**
```js
db.movies.aggregate([
  { $unwind: "$genres" },
  { $group: { _id: "$genres", count: { $sum: 1 } } },
  { $sort: { count: -1 } },
  { $limit: 10 }
])
```

**What you should see:** the top 10 genres, most common first.

**Write down your answer:** what are the top 3 genres, and roughly how many movies does each have?

### 12.8 Order matters

**Run these two and compare how long each takes:**
```js
// GOOD — filter first, so later stages handle far fewer documents
db.movies.aggregate([
  { $match: { year: { $gte: 2015 } } },
  { $unwind: "$genres" },
  { $group: { _id: "$genres", count: { $sum: 1 } } },
  { $sort: { count: -1 } }
])
```

```js
// SLOWER — unwinds all 20,000+ movies before throwing most of them away
db.movies.aggregate([
  { $unwind: "$genres" },
  { $group: { _id: "$genres", count: { $sum: 1 } } },
  { $sort: { count: -1 } }
])
```

> **Rule: put `$match` as early as you can.** Every stage after it then has less work to do.

---

## Part 13 — `$lookup`: Joining Two Collections

In Part 11 you joined `movies` and `comments` **by hand**, in two steps. `$lookup` does it in one command — but only inside a pipeline.

### 13.1 The four keys of `$lookup`

**Run this:**
```js
db.movies.aggregate([
  { $match: { title: "The Godfather" } },
  { $lookup: {
      from: "comments",
      localField: "_id",
      foreignField: "movie_id",
      as: "movieComments"
  } },
  { $project: { title: 1, year: 1, movieComments: 1, _id: 0 } }
])
```

| Key | Meaning |
|---|---|
| `from` | which **other collection** to pull from |
| `localField` | the field on **this** document (`movies._id`) |
| `foreignField` | the field on the **other** document (`comments.movie_id`) |
| `as` | the **new field name** to store the matches in |

**What you should see:** the movie document, with a new `movieComments` field holding an **array** of every matching comment.

> `$lookup` **always** produces an array — even if there is only one match, and even if there are none (then it's an empty array `[]`).

### 13.2 Counting the joined results

You rarely want all 300 comments. Often you just want how many.

**Run this:**
```js
db.movies.aggregate([
  { $match: { title: "The Godfather" } },
  { $lookup: {
      from: "comments",
      localField: "_id",
      foreignField: "movie_id",
      as: "movieComments"
  } },
  { $project: {
      title: 1,
      year: 1,
      numberOfComments: { $size: "$movieComments" },
      _id: 0
  } }
])
```

`$size` here counts the array `$lookup` built. Note the `$` prefix again on `"$movieComments"`.

### 13.3 `$unwind` the joined array — one row per comment

**Run this:**
```js
db.movies.aggregate([
  { $match: { title: "The Godfather" } },
  { $lookup: {
      from: "comments",
      localField: "_id",
      foreignField: "movie_id",
      as: "movieComments"
  } },
  { $unwind: "$movieComments" },
  { $project: {
      title: 1,
      commenter: "$movieComments.name",
      comment: "$movieComments.text",
      _id: 0
  } },
  { $limit: 5 }
])
```

**What you should see:** 5 flat rows, each with the movie title, one commenter's name, and their comment.

This is the closest MongoDB gets to a SQL `JOIN` result.

> Notice `commenter: "$movieComments.name"` — you can **rename** a field while projecting it. The new name goes on the left, the `$`-prefixed path on the right.

### 13.4 Joining the other direction

You can start from `comments` and pull in the movie instead. Just swap `localField` and `foreignField`.

**Run this:**
```js
db.comments.aggregate([
  { $limit: 5 },
  { $lookup: {
      from: "movies",
      localField: "movie_id",
      foreignField: "_id",
      as: "movie"
  } },
  { $unwind: "$movie" },
  { $project: {
      commenter: "$name",
      comment: "$text",
      movieTitle: "$movie.title",
      movieYear: "$movie.year",
      _id: 0
  } }
])
```

**Look carefully at why `$limit: 5` comes FIRST.** The `comments` collection has around 50,000 documents. Putting the limit before the `$lookup` means MongoDB only joins 5 of them instead of all 50,000.

### 13.5 Combining a join with a group

**Run this — the 5 most-commented movies from 1999:**
```js
db.movies.aggregate([
  { $match: { year: 1999 } },
  { $lookup: {
      from: "comments",
      localField: "_id",
      foreignField: "movie_id",
      as: "movieComments"
  } },
  { $project: {
      title: 1,
      commentCount: { $size: "$movieComments" },
      _id: 0
  } },
  { $sort: { commentCount: -1 } },
  { $limit: 5 }
])
```

**Write down your answer:** which 1999 film has the most comments?

### 13.6 `find()` or `aggregate()`?

| Your question | Use |
|---|---|
| "Which documents match?" | `find()` |
| "Show me only some fields, sorted" | `find()` — simpler and shorter |
| "How many / average / total, grouped by something" | `aggregate()` with `$group` |
| "One row per array item" | `aggregate()` with `$unwind` |
| "Data from two collections in one result" | `aggregate()` with `$lookup` |

> **`$lookup` is expensive.** It searches the other collection for every document that reaches it. Always `$match` (or `$limit`) **before** the `$lookup`, never after.

---

## Part 14 — Exercises: Set A (Basics)

Start with `use sample_mflix`. Nothing here changes data, so run anything as often as you like.

For every exercise, **write down the command you used** as well as the answer.

---

**A1.** Find all movies released in **1994**. Show only the first **5**.

*Check:* 5 documents, every one with `year: 1994`

---

**A2.** Find the single movie titled exactly **"The Godfather"** using `findOne`.

*Check:* one document comes back. **Write down** its `year` and its `imdb.rating`.

---

**A3.** Find movies with an `imdb.rating` of **9 or higher**. Return only `title` and `imdb.rating`, hide `_id`, and limit to **10**.

*Check:* every result has a rating of 9 or above

---

**A4.** Find movies released **between 1980 and 1989 inclusive**. Return only `title` and `year`, hide `_id`, limit to **5**.

*Check:* every year is in the 1980s

---

**A5.** Find movies rated **"PG"** *or* **"G"** in a single command using `$in`. Limit to **5**.

*Check:* every result has `rated` of either "PG" or "G"

---

**A6.** Find movies whose `genres` array contains **"Horror"**. Return only `title` and `genres`, limit to **5**.

*Check:* every result's `genres` list includes "Horror"

---

**A7.** Find movies whose `title` contains the word **"star"**, ignoring upper/lower case. Limit to **5**.

*Check:* you should see titles with both "Star" and "star" in them

---

**A8.** List the **5 newest** movies. Return only `title` and `year`, hide `_id`.

*Check:* the years go downward as you read the list

---

**A9.** List the **5 longest** movies by `runtime`. Return only `title` and `runtime`, hide `_id`, and make sure every result actually **has** a `runtime` field.

*Check:* no result is missing `runtime`

---

**A10.** Count how many movies are in the **"Documentary"** genre.

*Check:* **write down the number.**

---

**A11.** Count how many movies were released **before 1950**.

*Check:* **write down the number.**

---

**A12.** Use `distinct` to list every different value of the `rated` field.

**Write down your answer:** how many different ratings are there, and does the list contain anything you didn't expect?

---

## Part 15 — Exercises: Set B (Going Deeper)

---

**B1.** Find movies that are **both** "Action" **and** "Sci-Fi" (the `genres` array must contain both). Return only `title` and `genres`, limit to **5**.

*Check:* every result's `genres` contains both words

---

**B2.** Now find movies that are **either** "Action" **or** "Sci-Fi". Limit to **5**.

**Write down your answer:** which of B1 and B2 returns more movies, and why?

---

**B3.** Find movies where **"Christopher Nolan"** appears in the `directors` array. Return only `title` and `year`, hide `_id`, sorted **newest first**.

*Check:* **write down** how many came back.

---

**B4.** Find movies where the `cast` array contains **both** "Brad Pitt" **and** "Morgan Freeman". Return only `title` and `year`.

*Check:* **write down** the titles.

---

**B5.** Find movies with **exactly 2** genres. Return only `title` and `genres`, limit to **5**.

*Check:* every `genres` array has exactly two items

---

**B6.** Find movies whose `plot` mentions **"space"** (any case) **and** whose `year` is after **2000**. Return `title`, `year` and `plot`, limit to **5**.

*Check:* every plot contains the word, and every year is 2001 or later

---

**B7.** Find movies with **more than 50 award wins** (`awards.wins`). Return `title` and `awards.wins`, hide `_id`, sorted with the **most wins first**, limit **10**.

*Check:* the first result has the highest win count

---

**B8.** Count how many movies **have no `poster` field at all**.

*Check:* **write down the number.**

---

**B9.** Find the **5 lowest-rated** movies that actually have an `imdb.rating`. Return `title` and `imdb.rating`.

*Check:* no result has a blank or missing rating

---

**B10.** Show movies from **1999**, sorted by `title` A→Z, but **skip the first 10** and show the next **5**. Return only `title`.

*Check:* run it again without `.skip(10)` and confirm your 5 titles are results 11–15 of that list

---

**B11.** Find movies made in **Japan** (the `countries` array contains "Japan") that are also **"Animation"**. Return `title`, `year` and `countries`, sorted newest first, limit **5**.

*Check:* every result lists Japan in `countries`

---

**B12.** Pick any movie title you like. In two steps, find its `_id` and then count how many documents in the **`comments`** collection belong to it.

*Check:* **write down** the title you picked and the number of comments.

---

**B13.** Find all theaters in the state **"NY"**. Return only `location.address.city` and `location.address.street1`, hide `_id`, limit **5**.

*Check:* every result is a New York address

---

**B14.** Use `distinct` on the `theaters` collection to list every **state** that has a theater.

*Check:* **write down** how many states are in the list.

---

### Aggregation (after Parts 12–13)

**B15.** Rewrite exercise **A1** (movies from 1994, first 5) as an **aggregation pipeline** using `$match` and `$limit`.

*Check:* you get the same 5 movies as with `find()`

---

**B16.** Count how many movies exist **per `rated` value**, sorted with the most common first.

*Check:* one row per rating. **Write down** the top 3.

---

**B17.** For every year from **2000 onward**, show the **average `imdb.rating`** and **how many movies** that year has. Sort by year, oldest first. Only include movies that actually have an `imdb.rating`.

*Check:* one row per year, and every row has a count above zero

---

**B18.** Use `$unwind` and `$group` to find the **10 most common `cast` members** in the whole collection.

*Check:* **write down** the top 3 actors and their movie counts.

---

**B19.** Using `$lookup`, show the movie **"The Matrix"** with a field called `numberOfComments` holding how many comments it has. Return only `title`, `year` and `numberOfComments`.

*Check:* `numberOfComments` is a number, not an array

---

**B20.** Using `$lookup` and `$unwind`, show **5 comments** on any movie of your choice as flat rows containing `title`, `commenter` and `comment`.

*Check:* 5 rows, each with all three fields and no nested objects

---

**B21.** Find the **5 most-commented movies released in 2010 or later**. Use `$match` → `$lookup` → `$project` with `$size` → `$sort` → `$limit`.

*Check:* your `$match` comes **before** the `$lookup`. **Write down** the winning title.

---

## Part 16 — Mini Project: Movie Night Shortlist

You are picking a film for a movie night. Work through these and write down your final answer.

Your rules are:
- released **1990 or later**
- IMDb rating of **7.5 or higher**
- rated **"PG"** or **"PG-13"**
- genre includes **"Adventure"**
- runtime of **150 minutes or less**

---

**Step 1.** Write **one** `find()` command that applies all five rules at once.

**Step 2.** Return only `title`, `year`, `imdb.rating`, `runtime` and `rated`. Hide `_id`.

**Step 3.** Sort the results by rating, **best first**.

**Step 4.** Limit to the **top 5**.

**Step 5.** Count how many movies match all five rules **in total** — not just the 5 you displayed.

*Check:* your count should be larger than 5 (otherwise re-read your filter — one of the conditions is probably too strict)

**Step 6.** Take the **top movie** from your list. Find its `_id`, then find **3 comments** about it from the `comments` collection, showing only `name` and `text`.

**Step 7.** Now do Step 6 again **in a single command**, using an aggregation pipeline with `$lookup` and `$unwind`. Show `title`, `commenter` and `comment`.

*Check:* you get the same comments as Step 6, but as flat rows and without a `const` variable

**Step 8.** Using a pipeline, group your shortlist **by `rated`** and show how many of the matching films are PG and how many are PG-13.

**Step 9.** Write down your final answer: the film you picked, its year and rating, and one sentence from a comment about it.

---

**Stretch (optional).** Loosen exactly one rule — your choice — and re-run the count. Which rule was throwing away the most movies?

---

## Part 17 — Cheat Sheet

### Finding

| What you want | Command |
|---|---|
| Switch database | `use sample_mflix` |
| List collections | `show collections` |
| Peek at one document | `db.coll.findOne()` |
| Find one by filter | `db.coll.findOne({ field: value })` |
| Find many (always limit!) | `db.coll.find({filter}).limit(5)` |
| Count matches | `db.coll.countDocuments({filter})` |
| List a field's different values | `db.coll.distinct("field")` |

### Shaping the results

| What you want | Command |
|---|---|
| Only these fields | `db.coll.find({filter}, { title: 1, year: 1 })` |
| Only these, no `_id` | `db.coll.find({filter}, { title: 1, _id: 0 })` |
| Everything except these | `db.coll.find({filter}, { plot: 0, tomatoes: 0 })` |
| Sort ascending / descending | `.sort({ year: 1 })` / `.sort({ year: -1 })` |
| Sort by two fields | `.sort({ year: -1, title: 1 })` |
| First 5 | `.limit(5)` |
| Skip 10, then take 5 (page 3) | `.sort({...}).skip(10).limit(5)` |

### Filter operators

| Operator | Meaning | Example |
|---|---|---|
| *(none)* | equals exactly | `{ year: 1999 }` |
| `$gt` / `$gte` | greater than / or equal | `{ year: { $gt: 2010 } }` |
| `$lt` / `$lte` | less than / or equal | `{ runtime: { $lte: 150 } }` |
| `$ne` | not equal | `{ rated: { $ne: "R" } }` |
| `$in` | any value in a list | `{ rated: { $in: ["G", "PG"] } }` |
| `$nin` | none of the values in a list | `{ rated: { $nin: ["R"] } }` |
| `$or` | at least one filter matches | `{ $or: [{...}, {...}] }` |
| `$exists` | the field is / isn't present | `{ poster: { $exists: false } }` |
| `$regex` + `$options: "i"` | text contains, any case | `{ title: { $regex: "star", $options: "i" } }` |
| `^text` / `text$` | starts with / ends with | `{ title: { $regex: "^The " } }` |
| *(none)* on an array | array contains this value | `{ genres: "Comedy" }` |
| `$all` | array contains **all** of these | `{ genres: { $all: ["Comedy", "Romance"] } }` |
| `$size` | array has exactly N items | `{ genres: { $size: 2 } }` |
| `"a.b"` | a field inside an object | `{ "imdb.rating": { $gte: 8 } }` |
| `"a.b.c"` | deeper still | `{ "location.address.state": "CA" }` |

### Aggregation pipeline stages

A pipeline is an **array of stages**: `db.coll.aggregate([ {stage}, {stage}, ... ])`

| Stage | What it does | Example |
|---|---|---|
| `$match` | filter — same rules as a `find()` filter | `{ $match: { year: 1999 } }` |
| `$project` | choose / rename / compute fields | `{ $project: { title: 1, _id: 0 } }` |
| `$group` | one output row per group | `{ $group: { _id: "$rated", n: { $sum: 1 } } }` |
| `$unwind` | split an array into one row per item | `{ $unwind: "$genres" }` |
| `$lookup` | pull in matching documents from another collection | see below |
| `$sort` | order the results | `{ $sort: { n: -1 } }` |
| `$limit` / `$skip` | take / skip N documents | `{ $limit: 5 }` |
| `$count` | replace everything with a single total | `{ $count: "total" }` |

### Accumulators (used inside `$group`)

| Accumulator | What it does |
|---|---|
| `{ $sum: 1 }` | count the documents in the group |
| `{ $sum: "$field" }` | add up that field's values |
| `{ $avg: "$field" }` | average |
| `{ $min: "$field" }` / `{ $max: "$field" }` | smallest / largest |
| `{ $push: "$field" }` | collect every value into an array |

### `$lookup`

```js
{ $lookup: {
    from: "comments",        // the other collection
    localField: "_id",       // field on THIS document
    foreignField: "movie_id",// field on the OTHER document
    as: "movieComments"      // new field name (always an ARRAY)
} }
```

| Then... | Do this |
|---|---|
| just want the count | `{ $project: { n: { $size: "$movieComments" } } }` |
| want one row per match | `{ $unwind: "$movieComments" }` |
| want to rename a joined field | `{ $project: { commenter: "$movieComments.name" } }` |

> **The `$` prefix:** `"$rated"` means *the value of the field* `rated`. Without the `$` it is just plain text. You need it on every field name inside `$group`, `$unwind`, `$lookup`'s `$size`, and computed `$project` fields — but **not** on the left-hand names you are creating, and **not** inside `$match`.

> **Always `$match` or `$limit` before `$lookup`.** It searches the other collection once per incoming document.

### Useful fields in `sample_mflix.movies`

| Field | Type | Notes |
|---|---|---|
| `title`, `year`, `rated`, `runtime` | text / number | `rated` and `runtime` are missing on some movies |
| `genres`, `cast`, `directors`, `writers` | array of text | use array matching |
| `countries`, `languages` | array of text | |
| `plot`, `fullplot` | long text | use `$regex` |
| `imdb` | object | `imdb.rating`, `imdb.votes`, `imdb.id` |
| `awards` | object | `awards.wins`, `awards.nominations`, `awards.text` |
| `num_mflix_comments` | number | how many comments the movie has |

---

## Part 18 — Troubleshooting

### "My query returns nothing"

Work down this list in order:

1. **Are you in the right database?** Type `db` on its own. It should print `sample_mflix`.
2. **Capital letters.** `"comedy"` is not `"Comedy"`. Filters are case-sensitive.
3. **Does that value actually exist?** Run `db.movies.distinct("rated")` or `db.movies.distinct("genres")` and check your spelling against the real list.
4. **Does the field exist on those documents?** Run `db.movies.findOne()` and look. Then try `db.movies.countDocuments({ yourField: { $exists: true } })`.
5. **Is it a nested field?** `rating` won't work — it's `"imdb.rating"`, with quotes.
6. **Is it an array?** You still write `{ genres: "Comedy" }`, not `{ genres: ["Comedy"] }`. The second one means "the array is *exactly* this list".

### Common error messages

| Error | What went wrong | Fix |
|---|---|---|
| `SyntaxError: Unexpected token` | Missing `,` `}` `]` or `"` | Count your brackets. Quote every dotted key: `"imdb.rating"` |
| `TypeError: db.movies.findone is not a function` | Capital letters matter | It's `findOne`, not `findone` |
| `SyntaxError: Identifier 'movie' has already been declared` | You ran `const movie = ...` twice | Use a different variable name, or re-run the whole block at once |
| `Cannot do inclusion on field X in exclusion projection` | You mixed `1` and `0` in one projection | Use all `1`s or all `0`s. `_id: 0` is the only allowed mix |
| Nothing prints, just `Type "it" for more` | You forgot `.limit()` | Add `.limit(5)`. Type `it` to see the next page |

### Aggregation problems

| Error / symptom | What went wrong | Fix |
|---|---|---|
| `A pipeline stage specification object must contain exactly one field` | Two stages squashed into one `{ }` | Each stage gets its own `{ }`: `[ { $match: ... }, { $group: ... } ]` |
| `Unrecognized pipeline stage name` | Typo, or you passed an object instead of an array | `aggregate([ ... ])` needs **square brackets** |
| `The field 'x' must be an accumulator object` | A plain value inside `$group` | Every field except `_id` needs an accumulator: `{ $sum: 1 }`, `{ $avg: "$imdb.rating" }` |
| `$group` results all say `_id: null` | You wrote `_id: "rated"` instead of `_id: "$rated"` | Add the `$`. Without it you grouped everything by the text `"rated"` |
| `_id` values are whole arrays | You grouped by an array field | `$unwind` it first — see Part 12.7 |
| `$lookup` gives empty arrays for everything | `localField` and `foreignField` don't hold the same type | Check both with `findOne()`. `comments.movie_id` is an ObjectId and must match `movies._id`, not `movies.title` |
| A `$lookup` pipeline takes forever | You joined before filtering | Move `$match` (or `$limit`) **above** the `$lookup` |
| `FieldPath field names may not start with '$'` | You wrote `"$$field"` | One `$` only |

### Things that look like bugs but aren't

- **Two movies with the same title.** Remakes exist. `findOne` gives you whichever MongoDB reaches first — add `year` to your filter to pin it down.
- **A sort puts weird results first.** Some documents are missing that field, or store it as text instead of a number. Add `$exists: true` to your filter (see Part 10.3).
- **Your count differs from a classmate's by a few.** Atlas has shipped slightly different versions of the sample dataset over time. As long as you are close, your query is fine.
- **`$regex` feels slow.** It is. It reads every document. Normal for this lab.

### Starting over

You can't damage anything here — every command in this lab only reads. If you get confused, just run `use sample_mflix` and `db.movies.findOne()` to get your bearings again.
