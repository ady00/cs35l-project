// server/leaderboard.js
const express = require('express');
const router = express.Router();
const { requireAuth } = require('../middleware/requireAuth');

let scores = [
  { id: 1, username: "Player1", score: 500 } // TODO: UPDATE THIS TO USE SUPABASE.
];

// GET: Send scores
router.get('/', (req, res) => {
  res.json(scores);
});

// POST: Add a new score
router.post('/', requireAuth, (req, res) => {
  const { username, score } = req.body;
  scores.push({ id: Date.now(), username, score });
  res.json(scores);
});

module.exports = router;
