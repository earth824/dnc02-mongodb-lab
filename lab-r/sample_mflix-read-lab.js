// ============================================================
// MongoDB Lab: Reading Data (R)  —  sample_mflix on Atlas
//
// This is the companion script for sample_mflix-read-lab.md.
// The section numbers below match the Parts in the worksheet.
//
// HOW TO USE THIS FILE
//   The best way to learn is to type the commands yourself in
//   Compass's ">_ mongosh" tab while following the worksheet.
//   Use this file to catch up if you fall behind, or to check
//   what a command should look like.
//
//   To run the whole thing at once from a terminal:
//     mongosh "mongodb+srv://cluster0.xxxxx.mongodb.net/" \
//       --username <your-user> --file sample_mflix-read-lab.js
//
// BEFORE YOU START: in Atlas, open the "..." menu on your cluster
// and click "Load Sample Dataset". It takes a few minutes.
//
// NOTHING IN THIS SCRIPT CHANGES DATA. Every command only reads,
// so you can run it as many times as you like.
// ============================================================


// ------------------------------------------------------------
// PART 1 — explore what's in the database
// ------------------------------------------------------------
use("sample_mflix");

print("---- Collections in this database ----");
printjson(db.getCollectionNames());

print("---- How many movies? ----");
print(db.movies.countDocuments());

// Read this output carefully. Look for:
//   title, year, rated  -> plain text and numbers
//   genres, cast        -> ARRAYS   [ ]
//   imdb, awards        -> OBJECTS  { }
print("---- One whole movie document ----");
printjson(db.movies.findOne());

// distinct shows every different value a field holds.
// Use it whenever a filter returns nothing and you suspect
// you guessed a value wrong.
print("---- Every value of 'rated' ----");
printjson(db.movies.distinct("rated"));

print("---- Every genre name ----");
printjson(db.movies.distinct("genres"));


// ------------------------------------------------------------
// PART 2 — find() and findOne()
// find()    -> many documents (ALWAYS add .limit() while exploring)
// findOne() -> a single document, or null
// ------------------------------------------------------------
print("---- First 5 movies, no filter ----");
printjson(db.movies.find().limit(5).toArray());

print("---- findOne: The Godfather ----");
printjson(db.movies.findOne({ title: "The Godfather" }));

// Filters are case-sensitive. This one returns null.
print("---- findOne with the wrong capitals (expect null) ----");
printjson(db.movies.findOne({ title: "the godfather" }));


// ------------------------------------------------------------
// PART 3 — filtering with query operators
// ------------------------------------------------------------

// Exact match
print("---- Movies from 1999 ----");
printjson(db.movies.find({ year: 1999 }, { title: 1, year: 1, _id: 0 }).limit(5).toArray());

// $gt greater than / $gte greater than or equal
print("---- Movies released after 2010 ----");
printjson(db.movies.find({ year: { $gt: 2010 } }, { title: 1, year: 1, _id: 0 }).limit(5).toArray());

// Two operators on one field = a range
print("---- Movies from the 1990s ----");
printjson(
  db.movies.find({ year: { $gte: 1990, $lt: 2000 } }, { title: 1, year: 1, _id: 0 })
    .limit(5).toArray()
);

// $ne = not equal.
// CAREFUL: this also matches movies with NO 'rated' field,
// because a missing field is "not equal to R".
print("---- Movies not rated R ----");
printjson(db.movies.find({ rated: { $ne: "R" } }, { title: 1, rated: 1, _id: 0 }).limit(5).toArray());

// $in = match any value in a list (shorter than a long $or)
print("---- Movies rated G or PG ----");
printjson(
  db.movies.find({ rated: { $in: ["G", "PG"] } }, { title: 1, rated: 1, _id: 0 })
    .limit(5).toArray()
);


// ------------------------------------------------------------
// PART 4 — combining conditions
// ------------------------------------------------------------

// Two fields in one filter = AND. No $and needed.
print("---- 1999 movies rated R ----");
printjson(
  db.movies.find({ year: 1999, rated: "R" }, { title: 1, year: 1, rated: 1, _id: 0 })
    .limit(5).toArray()
);

// $or takes an ARRAY of filters. At least one must match.
print("---- Very old OR very new movies ----");
printjson(
  db.movies.find(
    { $or: [{ year: { $lt: 1930 } }, { year: { $gt: 2015 } }] },
    { title: 1, year: 1, _id: 0 }
  ).limit(5).toArray()
);

// Everything at the top level is AND-ed:
// "a Comedy, AND (rated G or PG)"
print("---- Comedies rated G or PG ----");
printjson(
  db.movies.find(
    { genres: "Comedy", $or: [{ rated: "G" }, { rated: "PG" }] },
    { title: 1, rated: 1, _id: 0 }
  ).limit(5).toArray()
);

// A realistic multi-condition filter.
// Note the quotes on "imdb.rating" — required for any key with a dot.
print("---- Comedies after 2010 rated above 7 ----");
printjson(
  db.movies.find(
    { genres: "Comedy", year: { $gt: 2010 }, "imdb.rating": { $gt: 7 } },
    { title: 1, year: 1, "imdb.rating": 1, _id: 0 }
  ).limit(5).toArray()
);


// ------------------------------------------------------------
// PART 5 — searching text with $regex
// ------------------------------------------------------------

// Without $options: "i" this misses "Love Story" (capital L)
print("---- Titles containing 'love' (case-sensitive) ----");
printjson(db.movies.find({ title: { $regex: "love" } }, { title: 1, _id: 0 }).limit(5).toArray());

// $options: "i" ignores upper/lower case. Use it almost every time.
print("---- Titles containing 'love' (any case) ----");
printjson(
  db.movies.find({ title: { $regex: "love", $options: "i" } }, { title: 1, _id: 0 })
    .limit(5).toArray()
);

// ^ means "starts with", $ means "ends with"
print("---- Titles starting with 'The' ----");
printjson(
  db.movies.find({ title: { $regex: "^The ", $options: "i" } }, { title: 1, _id: 0 })
    .limit(5).toArray()
);

print("---- Titles ending with 'Man' ----");
printjson(
  db.movies.find({ title: { $regex: "Man$", $options: "i" } }, { title: 1, _id: 0 })
    .limit(5).toArray()
);

// $regex reads every document one by one, so it is slow on 20,000+
// movies. Fine for learning; real apps use a text index instead.
print("---- Plots mentioning 'war' ----");
printjson(
  db.movies.find({ plot: { $regex: "war", $options: "i" } }, { title: 1, plot: 1, _id: 0 })
    .limit(5).toArray()
);


// ------------------------------------------------------------
// PART 6 — projection: choosing which fields come back
// The projection is the SECOND argument to find().
// ------------------------------------------------------------

// 1 = include. _id always comes back unless you say otherwise.
print("---- Title + year only ----");
printjson(db.movies.find({ year: 1999 }, { title: 1, year: 1 }).limit(5).toArray());

// _id: 0 hides it
print("---- Title + year, no _id ----");
printjson(db.movies.find({ year: 1999 }, { title: 1, year: 1, _id: 0 }).limit(5).toArray());

// 0 = exclude. You may list fields to INCLUDE or to EXCLUDE,
// but not both in the same projection (_id: 0 is the exception).
print("---- Everything EXCEPT the big text fields ----");
printjson(db.movies.find({ year: 1999 }, { plot: 0, fullplot: 0, tomatoes: 0 }).limit(2).toArray());

// You can project a nested field too
print("---- Title + imdb.rating only ----");
printjson(
  db.movies.find({ year: 1999 }, { title: 1, "imdb.rating": 1, _id: 0 }).limit(5).toArray()
);


// ------------------------------------------------------------
// PART 7 — sorting, limiting, skipping
// Chain them in this order: .sort() -> .skip() -> .limit()
// 1 = ascending (small to large), -1 = descending
// ------------------------------------------------------------

print("---- Top 5 highest-rated movies ----");
printjson(
  db.movies.find({ "imdb.rating": { $exists: true } }, { title: 1, "imdb.rating": 1, _id: 0 })
    .sort({ "imdb.rating": -1 })
    .limit(5)
    .toArray()
);

print("---- 5 oldest movies ----");
printjson(
  db.movies.find({}, { title: 1, year: 1, _id: 0 })
    .sort({ year: 1 })
    .limit(5)
    .toArray()
);

// Sort by two fields: newest first, then title A-Z within a year
print("---- Newest first, then title A-Z ----");
printjson(
  db.movies.find({}, { title: 1, year: 1, _id: 0 })
    .sort({ year: -1, title: 1 })
    .limit(10)
    .toArray()
);

// skip() is how "page 2" works on a website.
// ALWAYS sort() when you skip(), or the pages can repeat rows.
print("---- 1999 movies, results 1-5 ----");
printjson(
  db.movies.find({ year: 1999 }, { title: 1, _id: 0 }).sort({ title: 1 }).limit(5).toArray()
);

print("---- 1999 movies, results 6-10 ----");
printjson(
  db.movies.find({ year: 1999 }, { title: 1, _id: 0 })
    .sort({ title: 1 }).skip(5).limit(5).toArray()
);


// ------------------------------------------------------------
// PART 8 — counting
// countDocuments() takes the SAME filter as find().
// ------------------------------------------------------------
print("---- How many Comedies? ----");
print(db.movies.countDocuments({ genres: "Comedy" }));

print("---- How many movies from the 1990s? ----");
print(db.movies.countDocuments({ year: { $gte: 1990, $lt: 2000 } }));


// ============================================================
// GOING DEEPER
// ============================================================

// ------------------------------------------------------------
// PART 9 — searching inside arrays
// genres, cast, directors, countries and languages are arrays.
// ------------------------------------------------------------

// Write it as if it were a single value. MongoDB checks EVERY
// item in the array for you.
print("---- Movies tagged as Comedy ----");
printjson(db.movies.find({ genres: "Comedy" }, { title: 1, genres: 1, _id: 0 }).limit(5).toArray());

print("---- Movies with Tom Hanks in the cast ----");
printjson(db.movies.find({ cast: "Tom Hanks" }, { title: 1, year: 1, _id: 0 }).limit(5).toArray());

// $all = must contain ALL of these
print("---- Movies that are BOTH Comedy and Romance ----");
printjson(
  db.movies.find({ genres: { $all: ["Comedy", "Romance"] } }, { title: 1, genres: 1, _id: 0 })
    .limit(5).toArray()
);

// $in = must contain AT LEAST ONE of these. Compare the two!
print("---- Movies that are Comedy OR Romance ----");
printjson(
  db.movies.find({ genres: { $in: ["Comedy", "Romance"] } }, { title: 1, genres: 1, _id: 0 })
    .limit(5).toArray()
);

// $size needs an EXACT number. There is no "longer than 3" version.
print("---- Movies with exactly one genre ----");
printjson(
  db.movies.find({ genres: { $size: 1 } }, { title: 1, genres: 1, _id: 0 }).limit(5).toArray()
);

print("---- Movies made by the USA and France together ----");
printjson(
  db.movies.find({ countries: { $all: ["USA", "France"] } }, { title: 1, countries: 1, _id: 0 })
    .limit(5).toArray()
);


// ------------------------------------------------------------
// PART 10 — nested fields and MISSING fields
// Real data is incomplete. This is how you handle it.
// ------------------------------------------------------------

// Dot notation reaches inside an object. Quotes are required.
print("---- Movies with IMDb rating >= 8.5 ----");
printjson(
  db.movies.find({ "imdb.rating": { $gte: 8.5 } }, { title: 1, "imdb.rating": 1, _id: 0 })
    .limit(5).toArray()
);

print("---- Movies with more than 20 award wins ----");
printjson(
  db.movies.find({ "awards.wins": { $gt: 20 } }, { title: 1, "awards.wins": 1, _id: 0 })
    .limit(5).toArray()
);

// $exists asks whether the field is there at all
print("---- How many movies HAVE an imdb.rating? ----");
print(db.movies.countDocuments({ "imdb.rating": { $exists: true } }));

print("---- How many movies have NO 'rated' field? ----");
print(db.movies.countDocuments({ rated: { $exists: false } }));

// Why $exists matters when sorting:
// the first list puts blank/missing ratings at the top,
// the second one filters them out first.
print("---- Sorted lowest-first WITHOUT filtering (looks wrong) ----");
printjson(
  db.movies.find({}, { title: 1, "imdb.rating": 1, _id: 0 })
    .sort({ "imdb.rating": 1 }).limit(5).toArray()
);

print("---- Sorted lowest-first WITH $exists (correct) ----");
printjson(
  db.movies.find(
    { "imdb.rating": { $exists: true, $ne: "" } },
    { title: 1, "imdb.rating": 1, _id: 0 }
  ).sort({ "imdb.rating": 1 }).limit(5).toArray()
);


// ------------------------------------------------------------
// PART 11 — connecting two collections
// find() has no SQL-style join. You do it in two steps:
// get the id, then use it.
// ------------------------------------------------------------

print("---- One comment document (note the movie_id field) ----");
printjson(db.comments.findOne());

// Step 1: get the movie and its _id
const movie = db.movies.findOne({ title: "The Godfather" });

if (movie) {
  print("---- The _id of that movie ----");
  print(movie._id);

  // Step 2: use that _id over in the comments collection
  print("---- 5 comments about it ----");
  printjson(db.comments.find({ movie_id: movie._id }, { name: 1, text: 1, _id: 0 }).limit(5).toArray());

  print("---- How many comments in total? ----");
  print(db.comments.countDocuments({ movie_id: movie._id }));
} else {
  print("That title wasn't found - try another one.");
}

// Deeply nested data: location -> address -> state
print("---- One theater document ----");
printjson(db.theaters.findOne());

print("---- Theaters in California ----");
printjson(
  db.theaters.find({ "location.address.state": "CA" }, { "location.address": 1, _id: 0 })
    .limit(5).toArray()
);

print("---- How many theaters in Texas? ----");
print(db.theaters.countDocuments({ "location.address.state": "TX" }));

print("---- Every state that has a theater ----");
printjson(db.theaters.distinct("location.address.state"));


// ------------------------------------------------------------
// PART 12 — the aggregation pipeline
//
// find() answers "WHICH documents match?"
// aggregate() answers "how many / average / grouped by what?"
//
// A pipeline is an ARRAY of stages. Documents flow in at the top,
// each stage changes them, and the last stage is your result.
// Each stage gets its own { } inside the array.
// ------------------------------------------------------------

// $match is exactly a find() filter, written as a stage
print("---- $match: movies from 1999 ----");
printjson(
  db.movies.aggregate([
    { $match: { year: 1999 } },
    { $limit: 5 }
  ]).toArray()
);

// $project is exactly a projection, written as a stage
print("---- $project: title + year for comedies ----");
printjson(
  db.movies.aggregate([
    { $match: { genres: "Comedy" } },
    { $project: { title: 1, year: 1, _id: 0 } },
    { $limit: 5 }
  ]).toArray()
);

// $group is the reason aggregation exists.
//   _id: "$rated"      -> WHAT TO GROUP BY (one row per rated value)
//   "$rated"           -> the $ means "the VALUE of that field"
//   count: { $sum: 1 } -> add 1 per document, i.e. count them
print("---- $group: how many movies per rating? ----");
printjson(
  db.movies.aggregate([
    { $group: { _id: "$rated", count: { $sum: 1 } } },
    { $sort: { count: -1 } },
    { $limit: 5 }
  ]).toArray()
);

// $avg / $min / $max work the same way.
// Note $match comes FIRST — filter, then group.
print("---- Average IMDb rating per year, 2010 onwards ----");
printjson(
  db.movies.aggregate([
    { $match: { year: { $gte: 2010 }, "imdb.rating": { $exists: true } } },
    { $group: {
        _id: "$year",
        averageRating: { $avg: "$imdb.rating" },
        bestRating: { $max: "$imdb.rating" },
        howMany: { $sum: 1 }
    } },
    { $sort: { _id: 1 } }
  ]).toArray()
);

// Grouping by an ARRAY field doesn't do what you want:
// the _id values come out as whole arrays.
print("---- WRONG: grouping by the genres array ----");
printjson(
  db.movies.aggregate([
    { $group: { _id: "$genres", count: { $sum: 1 } } },
    { $limit: 5 }
  ]).toArray()
);

// $unwind splits a 3-item array into 3 copies of the document,
// each with a single value. Now the grouping works.
print("---- RIGHT: $unwind first, then group. Top 10 genres ----");
printjson(
  db.movies.aggregate([
    { $unwind: "$genres" },
    { $group: { _id: "$genres", count: { $sum: 1 } } },
    { $sort: { count: -1 } },
    { $limit: 10 }
  ]).toArray()
);

// ORDER MATTERS: $match early means every later stage does less
// work. This version only unwinds movies from 2015 onwards.
print("---- Genres of recent movies (filtered first = faster) ----");
printjson(
  db.movies.aggregate([
    { $match: { year: { $gte: 2015 } } },
    { $unwind: "$genres" },
    { $group: { _id: "$genres", count: { $sum: 1 } } },
    { $sort: { count: -1 } },
    { $limit: 10 }
  ]).toArray()
);


// ------------------------------------------------------------
// PART 13 — $lookup: joining two collections
//
// In Part 11 you joined movies and comments BY HAND in two steps.
// $lookup does it in one command - but only inside a pipeline.
//
//   from         -> which other collection
//   localField   -> the field on THIS document
//   foreignField -> the field on the OTHER document
//   as           -> new field name; ALWAYS an array, even if empty
// ------------------------------------------------------------

print("---- $lookup: The Godfather with its comments attached ----");
printjson(
  db.movies.aggregate([
    { $match: { title: "The Godfather" } },
    { $lookup: {
        from: "comments",
        localField: "_id",
        foreignField: "movie_id",
        as: "movieComments"
    } },
    { $project: { title: 1, year: 1, movieComments: 1, _id: 0 } }
  ]).toArray()
);

// Usually you only want the COUNT, not all the comments.
// $size counts the array that $lookup built.
print("---- Just the number of comments ----");
printjson(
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
  ]).toArray()
);

// $unwind the joined array to get one FLAT row per comment.
// This is the closest MongoDB gets to a SQL JOIN result.
// Note you can RENAME while projecting: newName: "$path.to.field"
print("---- One row per comment ----");
printjson(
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
  ]).toArray()
);

// The other direction: start from comments, pull in the movie.
// $limit: 5 comes FIRST on purpose - the comments collection has
// around 50,000 documents and we only want to join 5 of them.
print("---- Comments with their movie title ----");
printjson(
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
  ]).toArray()
);

// Join + count + sort: the most-commented films of 1999.
// $match is above $lookup so we only join 1999 movies.
print("---- 5 most-commented movies from 1999 ----");
printjson(
  db.movies.aggregate([
    { $match: { year: 1999 } },
    { $lookup: {
        from: "comments",
        localField: "_id",
        foreignField: "movie_id",
        as: "movieComments"
    } },
    { $project: { title: 1, commentCount: { $size: "$movieComments" }, _id: 0 } },
    { $sort: { commentCount: -1 } },
    { $limit: 5 }
  ]).toArray()
);


print("---- Script finished. Nothing was changed. ----");
