// server.js — serves the portfolio site and a tiny REST API
// for the contact/guestbook comments, backed by a local SQLite file.

const express = require("express");
const path = require("path");
const db = require("./db");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.static(path.join(__dirname, "docs")));

// Get all comments, newest first
app.get("/api/comments", (req, res) => {
  try {
    const rows = db.getAllComments();
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Could not load comments." });
  }
});

// Add a new comment
app.post("/api/comments", (req, res) => {
  const { name, message } = req.body || {};

  if (!name || !name.trim() || !message || !message.trim()) {
    return res.status(400).json({ error: "Name and message are both required." });
  }
  if (name.length > 60 || message.length > 500) {
    return res.status(400).json({ error: "Name or message is too long." });
  }

  try {
    const newComment = db.addComment(name.trim(), message.trim());
    res.status(201).json(newComment);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Could not save your message." });
  }
});

app.listen(PORT, () => {
  console.log(`Portfolio running at http://localhost:${PORT}`);
  console.log(`Local comment storage file: ${path.join(__dirname, "comments.json")}`);
});
