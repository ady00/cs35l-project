// server/routes/profile.js
const express = require('express');
const router = express.Router();
const { requireAuth } = require('../middleware/requireAuth');
const { supabase } = require('../supabase');
const { getDailyPano, todayPT } = require('./games');

// GET: Logged-in user's highest practice score and today's daily score
router.get('/', requireAuth, async (req, res) => {
  try {
    const userId = req.user.id;
    const date = todayPT();
    const pano = await getDailyPano(date);

    // 1. Today's daily score
    let todaysDailyScore = null;
    let todaysDailyTime = null;
    let dailyLocId = null;

    if (pano) {
      const { data: loc, error: locErr } = await supabase
        .from('locations')
        .select('id')
        .eq('pano_id', pano.pano_id)
        .maybeSingle();

      if (locErr) throw locErr;

      if (loc) {
        dailyLocId = loc.id;

        const { data: dailyGame, error: dailyErr } = await supabase
          .from('games')
          .select('score, time_ms')
          .eq('user_id', userId)
          .eq('status', 'completed')
          .eq('play_date', date)
          .eq('location_id', dailyLocId)
          .not('score', 'is', null)
          .maybeSingle();

        if (dailyErr) throw dailyErr;
        todaysDailyScore = dailyGame ? dailyGame.score : null;
        todaysDailyTime = dailyGame ? dailyGame.time_ms : null;
      }
    }

    // 2. Highest score
    const { data: bestPractice, error: practiceErr } = await supabase
      .from('games')
      .select('score, time_ms')
      .eq('user_id', userId)
      .eq('status', 'completed')
      .not('score', 'is', null)
      .order('score', { ascending: false })
      .limit(1)
      .maybeSingle();

    if (practiceErr) throw practiceErr;

    res.json({
      highestScore: bestPractice ? bestPractice.score : null,
      todaysDailyScore,
      highestScoreTime: bestPractice ? bestPractice.time_ms : null,
      todaysDailyTime,
    });
  } catch (err) {
    console.error('Profile error:', err);
    res.status(500).json({ error: 'Failed to load profile stats' });
  }
});

module.exports = router;