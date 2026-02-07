// question 1
// Model
const bookSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    minlength: 1
  },
  author: String
});

const Book = mongoose.model("Book", bookSchema, "books");

// Route
app.post("/collection/books", async (req, res) => {
  await Book.create(req.body);
  res.json({ ok: 1 });
});

//question 2
const authorSchema = new mongoose.Schema({
  name: String,
  nationality: String
});

const Author = mongoose.model("Author", authorSchema);

app.post("/collection/authors", async (req, res) => {
  await Author.create(req.body);
  res.json({ ok: 1 });
});

//question 3
app.post("/collection/logs/capped", async (req, res) => {
  const db = mongoose.connection.db;
  await db.createCollection("logs", {
    capped: true,
    size: 1048576
  });
  res.json({ ok: 1 });
});

//question 4
app.post("/collection/books/index", async (req, res) => {
  await Book.collection.createIndex({ title: 1 });
  res.json({ ok: 1 });
});

//question 5

router.post("/", async (req, res) => {
  const result = await Book.create(req.body);
  res.json({ acknowledged: true, insertedId: result._id });
});


//question 6


router.post("/batch", async (req, res) => {
  const result = await Book.insertMany(req.body);
  res.json({
    acknowledged: true,
    insertedIds: result.map(doc => doc._id)
  });
});

//question 7

router.post("/", async (req, res) => {
  const db = mongoose.connection.db;
  const result = await db.collection("logs").insertOne(req.body);
  res.json(result);
});

//question 8 

router.patch("/future", async (req, res) => {
  const result = await Book.updateOne(
    { title: "Future" },
    { $set: { year: 2022 } }
  );

  res.json(result);
});

//question 9

router.get("/title", async (req, res) => {
  const book = await Book.findOne({ title: "Brave New World" });
  res.json(book);
});

//question 10
router.get("/year-range", async (req, res) => {
  const { from, to } = req.query;
  const books = await Book.find({
    year: { $gte: Number(from), $lte: Number(to) }
  });
  res.json(books);
});

//question 11
router.get("/genre/:genre", async (req, res) => {
  const books = await Book.find({
    genres: req.params.genre
  });
  res.json(books);
});

//question 12

router.get("/skip-limit", async (req, res) => {
  const books = await Book.find({})
    .sort({ year: -1 })   
    .skip(2)             
    .limit(3);            

  res.json(books);
});

//question 13

router.get("/year-integer", async (req, res) => {
  const books = await Book.find({
    year: { $type: "int" } // أو "number" حسب نسخة MongoDB
  });

  res.json(books);
});

//question 14

router.get("/exclude-genres", async (req, res) => {
  const books = await Book.find({
    genres: { $nin: ["Horror", "Science fiction"] }
  });

  res.json(books);
});

//question 15

router.delete("/before-year", async (req, res) => {
  const result = await Book.deleteMany({
    year: { $lt: 2000 }
  });

  res.json(result);
});

//question 16

router.get("/aggregate1", async (req, res) => {
  const result = await Book.aggregate([
    { $match: { year: { $gt: 2000 } } },
    { $sort: { year: -1 } }
  ]);

  res.json(result);
});

//question 17

router.get("/aggregate2", async (req, res) => {
  const result = await Book.aggregate([
    { $match: { year: { $gt: 2000 } } },
    {
      $project: {
        _id: 0,
        title: 1,
        author: 1,
        year: 1
      }
    }
  ]);

  res.json(result);
});

//question 18

router.get("/aggregate3", async (req, res) => {
  const result = await Book.aggregate([
    { $unwind: "$genres" },
    {
      $project: {
        _id: 0,
        title: 1,
        genre: "$genres"
      }
    }
  ]);

  res.json(result);
});

//question 19


router.get("/aggregate4", async (req, res) => {
  const result = await Book.aggregate([
    {
      $lookup: {
        from: "logs",
        localField: "_id",
        foreignField: "book_id",
        as: "book_logs"
      }
    }
  ]);

  res.json(result);
});
