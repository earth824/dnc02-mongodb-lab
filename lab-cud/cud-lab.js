// ============================================================
// MongoDB Lab: Create, Update & Delete (CUD)  —  MongoDB Atlas
//
// This is the companion script for mongodb-cud-lab.md.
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
//       --username <your-user> --file cud-lab.js
//
// NOTE: this script only CREATES, UPDATES and DELETES data.
// Searching and querying is the read lab:
//   lab-r/sample_mflix-read-lab.js
// The find() calls here are only to check our work.
//
// IF YOUR CLASS SHARES ONE ATLAS CLUSTER: change "school" on the
// next line to your own name (e.g. "school_aisha") so you don't
// overwrite a classmate's data.
// ============================================================


// ------------------------------------------------------------
// PART 1 — create the database and collection
// There is no "create database" command. The database and the
// collection appear the first time you insert a document.
// ------------------------------------------------------------
use("school");

db.students.insertOne({
  name: "Aisha Khan",
  age: 20,
  major: "Computer Science",
  gpa: 3.7
});


// ------------------------------------------------------------
// PART 2 — CREATE: insertOne / insertMany
// ------------------------------------------------------------

// One document at a time
db.students.insertOne({
  name: "Liam Smith",
  age: 22,
  major: "Mathematics",
  gpa: 3.2
});

// Several at once — note the square brackets [ ] around the list
db.students.insertMany([
  { name: "Maria Garcia", age: 21, major: "Biology", gpa: 3.9 },
  { name: "Wei Chen", age: 23, major: "Physics", gpa: 3.5 },
  { name: "Fatima Ali", age: 19, major: "Computer Science", gpa: 3.8 }
]);

// Checking our work — should be 5
print("---- After CREATE: how many students? ----");
print(db.students.countDocuments());
printjson(db.students.find().toArray());


// ------------------------------------------------------------
// PART 3 — UPDATE: updateOne / updateMany / replaceOne
// Every update has two parts: a FILTER and an UPDATE.
// ------------------------------------------------------------

// Change one field on one document
db.students.updateOne(
  { name: "Liam Smith" },     // filter: which document?
  { $set: { gpa: 3.4 } }      // update: what changes?
);

// updateOne only changes the FIRST match.
// Use updateMany to change all of them.
db.students.updateMany(
  { major: "Computer Science" },
  { $set: { scholarship: true } }
);

// An empty filter {} means EVERY document. Be careful with it.
db.students.updateMany(
  {},
  { $inc: { age: 1 } }        // $inc adds to a number
);

// $set also ADDS a field that didn't exist before.
// Now only Maria has an email — that is perfectly normal in MongoDB.
db.students.updateOne(
  { name: "Maria Garcia" },
  { $set: { email: "maria.garcia@school.edu" } }
);

// replaceOne swaps the WHOLE document.
// Anything you don't list is lost — compare this with updateOne.
db.students.replaceOne(
  { name: "Wei Chen" },
  { name: "Wei Chen", age: 24, major: "Engineering", gpa: 3.6 }
);

print("---- After UPDATE: all students ----");
printjson(db.students.find().toArray());


// ------------------------------------------------------------
// PART 4 — DELETE: deleteOne / deleteMany / drop
// There is no undo. Your data is on a real server in the cloud.
// ------------------------------------------------------------

db.students.deleteOne({ name: "Liam Smith" });

print("---- After deleting Liam Smith ----");
printjson(db.students.find().toArray());

// Delete everything that matches a condition.
// Nobody has a GPA below 3.0 right now, so deletedCount will be 0.
db.students.deleteMany({ gpa: { $lt: 3.0 } });

print("---- End of Part 4: how many students? ----");
print(db.students.countDocuments());


// ============================================================
// GOING DEEPER
// Nested objects, arrays, and the rest of the update operators
// ============================================================

// ------------------------------------------------------------
// PART 5 — a richer dataset
// This block DROPS the collection and re-creates it.
// Run it again any time your data gets confusing — it is safe.
// ------------------------------------------------------------
db.students.drop();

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
]);

// Look at the shape: an object inside a document (contact),
// an array of objects (courses), and an array of text (tags).
print("---- Seeded 5 students. Here is the first one ----");
printjson(db.students.findOne({ _id: 1 }));


// ------------------------------------------------------------
// PART 6 — _id must be unique, but it can be any type
// ------------------------------------------------------------

// This is SUPPOSED to fail: _id 1 already exists (E11000)
print("---- Trying to reuse _id: 1 — this should fail ----");
try {
  db.students.insertOne({ _id: 1, name: "Copycat" });
} catch (e) {
  print("Got the expected error: " + e.message);
}

// An _id doesn't have to be a number — text works too
db.students.insertOne({ _id: "guest-001", name: "Visiting Student", age: 25 });
print("---- A document with a text _id ----");
printjson(db.students.findOne({ _id: "guest-001" }));

db.students.deleteOne({ _id: "guest-001" });


// ------------------------------------------------------------
// PART 7 — CREATE, going deeper
// ------------------------------------------------------------

// 7.1 Every write sends back a result. Read it!
const insertResult = db.students.insertOne({
  _id: 6,
  name: "Noah Park",
  age: 20,
  major: "Biology",
  gpa: 3.1,
  contact: { email: "noah@school.edu", phone: "555-0106" },
  courses: [],
  tags: []
});
print("---- insertOne result ----");
printjson(insertResult);

// 7.2 ordered: false — _id 6 already exists so that one fails,
//     but 7 and 8 still get inserted. Without ordered: false it
//     would stop at the first error instead.
print("---- insertMany with ordered: false ----");
try {
  db.students.insertMany(
    [
      { _id: 6, name: "Duplicate Person", age: 30 },
      { _id: 7, name: "Olivia Brown", age: 21, major: "History", gpa: 3.4, courses: [], tags: [] },
      { _id: 8, name: "Ethan Wright", age: 24, major: "Physics", gpa: 2.9, courses: [], tags: [] }
    ],
    { ordered: false }
  );
} catch (e) {
  print("One insert failed, the other two still went through.");
}
print("How many students now? " + db.students.countDocuments());   // 8


// ------------------------------------------------------------
// PART 8 — UPDATE, going deeper
// ------------------------------------------------------------

// 8.1 matchedCount vs modifiedCount.
//     matchedCount: 0  -> your filter is wrong, nothing was found
//     modifiedCount: 0 -> found it, but the value was already that
const updateResult = db.students.updateOne(
  { name: "Liam Smith" },
  { $set: { gpa: 3.3 } }
);
print("---- updateOne result ----");
printjson(updateResult);

// 8.2 $unset removes a field. The "" is just a placeholder.
db.students.updateOne({ name: "Ethan Wright" }, { $unset: { gpa: "" } });

// 8.3 $rename renames a field — here we rename it and change it back
db.students.updateMany({}, { $rename: { major: "program" } });
db.students.updateMany({}, { $rename: { program: "major" } });

// 8.4 Number operators.
//     You may see a long tail of digits like 3.8850000000000002.
//     That is normal: computers store decimals approximately.
db.students.updateOne({ _id: 1 }, { $mul: { gpa: 1.05 } });   // multiply
db.students.updateOne({ _id: 1 }, { $min: { gpa: 4.0 } });    // no change: 4.0 is HIGHER
db.students.updateOne({ _id: 1 }, { $max: { gpa: 4.0 } });    // raises it to 4.0

// 8.5 $currentDate stamps the exact moment the command ran
db.students.updateMany({}, { $currentDate: { updatedAt: true } });
print("---- Student 1 after the number operators + $currentDate ----");
printjson(db.students.findOne({ _id: 1 }));

// 8.6 Changing a field inside an object.
//     THE MOST COMMON BEGINNER MISTAKE IN MONGODB.

// WRONG — this replaces the whole contact object, so the phone is lost
db.students.updateOne({ _id: 2 }, { $set: { contact: { email: "new@school.edu" } } });
print("---- WRONG way: the phone number is gone ----");
printjson(db.students.findOne({ _id: 2 }).contact);

// RIGHT — dot notation changes only the one field.
// The quotes around "contact.phone" are required.
db.students.updateOne({ _id: 2 }, { $set: { "contact.phone": "555-9999" } });
print("---- RIGHT way: only the phone changed ----");
printjson(db.students.findOne({ _id: 2 }).contact);

// 8.7 Array operators. Wei Chen (_id 4) starts with tags: []
db.students.updateOne({ _id: 4 }, { $push: { tags: "athlete" } });
//   -> ["athlete"]
db.students.updateOne({ _id: 4 }, { $push: { tags: { $each: ["dorm", "part-time"] } } });
//   -> ["athlete", "dorm", "part-time"]
db.students.updateOne({ _id: 4 }, { $addToSet: { tags: "athlete" } });
//   -> unchanged: $addToSet refuses duplicates
db.students.updateOne({ _id: 4 }, { $addToSet: { tags: "tutor" } });
//   -> ["athlete", "dorm", "part-time", "tutor"]
db.students.updateOne({ _id: 4 }, { $pull: { tags: "dorm" } });
//   -> removes every item equal to "dorm"
db.students.updateOne({ _id: 4 }, { $pop: { tags: 1 } });
//   -> removes the LAST item (use -1 for the first)
print("---- Student 4 tags after the array operators ----");
printjson(db.students.findOne({ _id: 4 }).tags);

// 8.8 You can push a whole object into an array
db.students.updateOne(
  { _id: 4 },
  { $push: { courses: { code: "PH250", title: "Thermodynamics", grade: null } } }
);

// 8.9 The positional operator $ = "the array item that matched my filter".
//     Notice the filter has TWO parts: which document, and which item.
db.students.updateOne(
  { _id: 4, "courses.code": "PH250" },
  { $set: { "courses.$.grade": "A-" } }
);
print("---- Student 4 courses: only PH250 was graded ----");
printjson(db.students.findOne({ _id: 4 }).courses);

// 8.10 upsert: update it, or create it if it isn't there.
//      First run CREATES her (look for upsertedId).
const upsert1 = db.students.updateOne(
  { name: "Sofia Rossi" },
  { $set: { age: 20, major: "Art History", gpa: 3.6 } },
  { upsert: true }
);
print("---- First upsert: she was created ----");
printjson(upsert1);

//      Second run UPDATES her (matchedCount: 1).
const upsert2 = db.students.updateOne(
  { name: "Sofia Rossi" },
  { $set: { gpa: 3.65 } },
  { upsert: true }
);
print("---- Second upsert: she was updated ----");
printjson(upsert2);

// 8.11 findOneAndUpdate gives you the document back,
//      not just the counts.
print("---- returnDocument: 'after' — Maria's NEW age ----");
printjson(
  db.students.findOneAndUpdate(
    { name: "Maria Garcia" },
    { $inc: { age: 1 } },
    { returnDocument: "after" }
  )
);

print("---- returnDocument: 'before' — changed back, shown as it WAS ----");
printjson(
  db.students.findOneAndUpdate(
    { name: "Maria Garcia" },
    { $inc: { age: -1 } },
    { returnDocument: "before" }
  )
);


// ------------------------------------------------------------
// PART 9 — DELETE, going deeper
// ------------------------------------------------------------

// 9.1 ALWAYS look before you delete. Make this a habit.
print("---- About to delete these (GPA below 3.0) ----");
printjson(db.students.find({ gpa: { $lt: 3.0 } }).toArray());
db.students.deleteMany({ gpa: { $lt: 3.0 } });

// 9.2 $in matches any value in a list — shorter than two deleteOne calls
db.students.deleteMany({ _id: { $in: [7, 8] } });

// 9.3 Read the result. deletedCount: 0 means your filter matched nothing.
const deleteResult = db.students.deleteMany({ major: "Art History" });
print("---- deleteMany result ----");
printjson(deleteResult);

// 9.4 findOneAndDelete hands back the document it removed,
//     so you could put it back if it was a mistake.
print("---- findOneAndDelete: the document that was removed ----");
printjson(db.students.findOneAndDelete({ name: "Noah Park" }));

// 9.5 Removing a FIELD is not the same as removing a DOCUMENT
db.students.updateOne({ _id: 1 }, { $unset: { updatedAt: "" } });  // field only
// db.students.deleteOne({ _id: 1 });                              // whole document


// ------------------------------------------------------------
// PART 10 — bulkWrite: insert, update and delete in one command.
// Your database is in the cloud, so one trip across the internet
// is much faster than four separate ones.
// The operations run in the order you list them — which is why
// Hana Sato is inserted and then deleted by the same command.
// ------------------------------------------------------------
const bulkResult = db.students.bulkWrite([
  { insertOne: { document: { _id: 10, name: "Hana Sato", age: 20, major: "Design", gpa: 3.6, tags: [] } } },
  { updateOne: { filter: { _id: 2 }, update: { $set: { gpa: 3.35 } } } },
  { updateMany: { filter: { major: "Computer Science" }, update: { $addToSet: { tags: "cs-club" } } } },
  { deleteOne: { filter: { _id: 10 } } }
]);
print("---- bulkWrite result ----");
printjson(bulkResult);


// ------------------------------------------------------------
// FINAL CHECK
// Compare this with the Documents tab in Compass — same data,
// two different views of one database running on Atlas.
// ------------------------------------------------------------
print("---- Final students collection ----");
printjson(db.students.find().toArray());
print("Total documents: " + db.students.countDocuments());

// Remove the // to run these:

// db.students.deleteMany({});   // empty the collection, keep it
// db.students.drop();           // delete the collection itself
// db.dropDatabase();            // delete the WHOLE database - careful!

print("---- Script finished ----");
