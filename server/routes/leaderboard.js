const express = require('express');
const router = express.Router();
const { supabase } = require('../supabase');

// GET: Overall leaderboard ranked by highest score
router.get('/', async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('games')
      .select('id, user_id, score, users(username)')
      .eq('status', 'completed')
      .order('score', { ascending: false });

    if (error) throw error;

    // Keep only each user's highest score
    const bestByUser = new Map();

    for (const game of data) {
      if (game.score == null) continue;
      if (!bestByUser.has(game.user_id)) {
        bestByUser.set(game.user_id, {
          id: game.id,
          username: game.users?.username || 'Unknown',
          score: game.score,
        });
      }
    }

    res.json(Array.from(bestByUser.values()));
  } catch (err) {
    console.error('Leaderboard error:', err);
    res.status(500).json({ error: 'Failed to load leaderboard' });
  }
});

module.exports = router;