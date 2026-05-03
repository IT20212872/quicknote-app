const express = require("express");
const cors = require("cors");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
require("dotenv").config();

const app = express();

app.use(cors());
app.use(express.json());

let users = [];
let notes = [];

const JWT_SECRET = process.env.JWT_SECRET || "secret123";

// Home
app.get("/", (req, res) => {
  res.send("QuickNote API running");
});

// Auth middleware
function protect(req, res, next) {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({ message: "No token provided" });
  }

  try {
    const token = authHeader.split(" ")[1];
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded;
    next();
  } catch (error) {
    res.status(401).json({ message: "Invalid token" });
  }
}

// Register
app.post("/api/auth/register", async (req, res) => {
  const { name, email, password } = req.body;

  if (!name || !email || !password) {
    return res.status(400).json({ message: "All fields required" });
  }

  const existingUser = users.find((u) => u.email === email);

  if (existingUser) {
    return res.status(400).json({ message: "Email already registered" });
  }

  const hashedPassword = await bcrypt.hash(password, 10);

  const user = {
    id: Date.now().toString(),
    name,
    email,
    password: hashedPassword
  };

  users.push(user);

  res.json({ message: "User registered successfully" });
});

// Login
app.post("/api/auth/login", async (req, res) => {
  const { email, password } = req.body;

  const user = users.find((u) => u.email === email);

  if (!user) {
    return res.status(400).json({ message: "Invalid email or password" });
  }

  const isMatch = await bcrypt.compare(password, user.password);

  if (!isMatch) {
    return res.status(400).json({ message: "Invalid email or password" });
  }

  const token = jwt.sign(
    { id: user.id, email: user.email },
    JWT_SECRET,
    { expiresIn: "1d" }
  );

  res.json({
    message: "Login successful",
    token,
    user: {
      id: user.id,
      name: user.name,
      email: user.email
    }
  });
});

// Add note - protected
app.post("/api/notes", protect, (req, res) => {
  const { title, content } = req.body;

  const note = {
    id: Date.now().toString(),
    title,
    content,
    userId: req.user.id,
    createdAt: new Date()
  };

  notes.push(note);
  res.json(note);
});

// View notes - protected
app.get("/api/notes", protect, (req, res) => {
  const userNotes = notes.filter((note) => note.userId === req.user.id);
  res.json(userNotes);
});

// Update note - protected
app.put("/api/notes/:id", protect, (req, res) => {
  const { title, content } = req.body;

  const note = notes.find(
    (n) => n.id === req.params.id && n.userId === req.user.id
  );

  if (!note) {
    return res.status(404).json({ message: "Note not found" });
  }

  note.title = title;
  note.content = content;

  res.json(note);
});

// Delete note - protected
app.delete("/api/notes/:id", protect, (req, res) => {
  notes = notes.filter(
    (n) => !(n.id === req.params.id && n.userId === req.user.id)
  );

  res.json({ message: "Note deleted successfully" });
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log("QuickNote API with JWT auth running on port " + PORT);
});