// server/leaderboard.js
const express = require('express');
const router = express.Router();

let scores = [
  { id: 1, username: "Player1", score: 500 }
];

// GET: Send scores
router.get('/', (req, res) => {
  res.json(scores);
});

// POST: Add a new score
router.post('/', (req, res) => {
  const { username, score } = req.body;
  scores.push({ id: Date.now(), username, score });
  res.json(scores);
});

module.exports = router;
