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
      .select('id, score, users(username)')
      .eq('status', 'completed')
      .eq('play_date', date)
      .eq('location_id', loc.id)
      .not('score', 'is', null)
      .order('score', { ascending: false })
      .limit(10);

    if (error) throw error;

    res.json(
      data.map((game) => ({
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