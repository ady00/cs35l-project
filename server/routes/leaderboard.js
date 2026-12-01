const express = require('express');
const router = express.Router();
const { supabase } = require('../supabase');
const { getDailyPano, todayPT } = require('./games');

// GET: Today's daily challenge leaderboard
router.get('/', async (req, res) => {
  try {
    const date = todayPT();
    const pano = await getDailyPano(date);

    const { data: loc, error: locErr } = await supabase
      .from('locations')
      .select('id')
      .eq('pano_id', pano.pano_id)
      .maybeSingle();

    if (locErr) throw locErr;
    if (!loc) return res.json([]);

    const { data, error } = await supabase
      .from('games')
      .select('id, score, started_at, guessed_at, users(username)')
      .eq('status', 'completed')
      .eq('play_date', date)
      .eq('location_id', loc.id)
      .not('score', 'is', null);

    if (error) throw error;
//first sorts by score then by time taken to guess if the score is the same
    const sorted = data.sort((a, b) => {
      if (b.score !== a.score) return b.score - a.score;
      const timeA = new Date(a.guessed_at) - new Date(a.started_at);
      const timeB = new Date(b.guessed_at) - new Date(b.started_at);
      return timeA - timeB;
    });

    res.json(
      sorted.map((game) => ({
        id: game.id,
        username: game.users?.username || 'Unknown',
        score: game.score,
      }))
    );
  } catch (err) {
    console.error('Leaderboard error:', err);
    res.status(500).json({ error: 'Failed to load leaderboard' });
  }
});

module.exports = router;