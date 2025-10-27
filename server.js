// backend/server.js
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");

const app = express();
const PORT = 3000;

// Middleware
app.use(cors());
app.use(express.json());

// MongoDB connection
mongoose.connect("mongodb://127.0.0.1:27017/library", {
  useNewUrlParser: true,
  useUnifiedTopology: true,
});

const db = mongoose.connection;
db.on("error", console.error.bind(console, "MongoDB connection error:"));
db.once("open", () => console.log("Connected to MongoDB"));

// Book schema
const bookSchema = new mongoose.Schema({
  id: { type: Number, required: true, unique: true },
  name: { type: String, required: true },
  qty: { type: Number, required: true },
});

const Book = mongoose.model("Book", bookSchema);

// Routes
app.get("/books", async (req, res) => {
  try {
    const books = await Book.find({});
    res.json(books);
  } catch (err) {
    res.status(500).json({ msg: "Server error" });
  }
});

app.post("/books", async (req, res) => {
  try {
    const { id, name, qty } = req.body;

    if (!id || !name || qty === undefined) return res.status(400).json({ msg: "All fields required" });

    const exists = await Book.findOne({ id });
    if (exists) return res.status(400).json({ msg: "Book ID already exists" });

    const newBook = new Book({ id, name, qty });
    await newBook.save();
    res.json({ book: newBook, msg: "Book added successfully" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ msg: "Server error" });
  }
});

app.put("/books/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const { name, qty } = req.body;

    const updated = await Book.findOneAndUpdate(
      { id: parseInt(id) },
      { name, qty },
      { new: true }
    );

    if (!updated) return res.status(404).json({ msg: "Book not found" });

    res.json({ book: updated, msg: "Book updated successfully" });
  } catch (err) {
    res.status(500).json({ msg: "Server error" });
  }
});

app.delete("/books/:id", async (req, res) => {
  try {
    const { id } = req.params;

    const deleted = await Book.findOneAndDelete({ id: parseInt(id) });
    if (!deleted) return res.status(404).json({ msg: "Book not found" });

    res.json({ msg: "Book deleted successfully" });
  } catch (err) {
    res.status(500).json({ msg: "Server error" });
  }
});

// Start server
app.listen(PORT, () => console.log(`Server running at http://localhost:${PORT}`));
