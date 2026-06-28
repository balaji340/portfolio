// db.js — stores comments in a local JSON file.
// This keeps the app working without native build dependencies.

const fs = require("fs");
const path = require("path");

const DB_PATH = path.join(__dirname, "comments.json");

function ensureDbFile() {
  if (!fs.existsSync(DB_PATH)) {
    fs.writeFileSync(DB_PATH, JSON.stringify({ comments: [] }, null, 2), "utf8");
  }
}

function loadComments() {
  ensureDbFile();
  const text = fs.readFileSync(DB_PATH, "utf8");
  const data = JSON.parse(text);
  return Array.isArray(data.comments) ? data.comments : [];
}

function saveComments(comments) {
  fs.writeFileSync(DB_PATH, JSON.stringify({ comments }, null, 2), "utf8");
}

function getAllComments() {
  return loadComments().slice().sort((a, b) => b.id - a.id);
}

function addComment(name, message) {
  const comments = loadComments();
  const nextId = comments.length ? Math.max(...comments.map((c) => c.id)) + 1 : 1;
  const newComment = {
    id: nextId,
    name,
    message,
    created_at: new Date().toISOString(),
  };
  comments.push(newComment);
  saveComments(comments);
  return newComment;
}

module.exports = {
  getAllComments,
  addComment,
};
