const express = require("express");
const cors = require("cors");
require("dotenv").config();

const app = express();

app.use(cors());
app.use(express.json());

let notes = [];
let users = [];

// Test route
app.get("/", (req, res) => {
  res.send("QuickNote API running");
});

// Register
app.post("/api/auth/register", (req, res) => {
  const { name, email, password } = req.body;

  const user = {
    id: Date.now().toString(),
    name,
    email,
    password
  };

  users.push(user);

  res.json({
    message: "User registered successfully",
    user
  });
});

// Login
app.post("/api/auth/login", (req, res) => {
  const { email, password } = req.body;

  const user = users.find(
    (u) => u.email === email && u.password === password
  );

  if (!user) {
    return res.status(400).json({ message: "Invalid email or password" });
  }

  res.json({
    message: "Login successful",
    token: "demo-token",
    user
  });
});

// Add note
app.post("/api/notes", (req, res) => {
  const { title, content } = req.body;

  const note = {
    id: Date.now().toString(),
    title,
    content,
    createdAt: new Date()
  };

  notes.push(note);
  res.json(note);
});

// View notes
app.get("/api/notes", (req, res) => {
  res.json(notes);
});

// Update note
app.put("/api/notes/:id", (req, res) => {
  const { title, content } = req.body;

  const note = notes.find((n) => n.id === req.params.id);

  if (!note) {
    return res.status(404).json({ message: "Note not found" });
  }

  note.title = title;
  note.content = content;

  res.json(note);
});

// Delete note
app.delete("/api/notes/:id", (req, res) => {
  notes = notes.filter((n) => n.id !== req.params.id);
  res.json({ message: "Note deleted successfully" });
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log("QuickNote demo server running on port " + PORT);
});