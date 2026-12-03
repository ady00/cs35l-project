const test = require('node:test');
const assert = require('node:assert/strict');
const { sortLeaderboardGames } = require('../utils/leaderboard');

test('leaderboard sorts by score, then by fastest completion time', () => {
  const games = [
    { id: 'lower-score', score: 4000, started_at: '2026-12-03T10:00:00Z', guessed_at: '2026-12-03T10:00:05Z' },
    { id: 'slower-tie', score: 4500, started_at: '2026-12-03T10:00:00Z', guessed_at: '2026-12-03T10:01:00Z' },
    { id: 'higher-score', score: 5000, started_at: '2026-12-03T10:00:00Z', guessed_at: '2026-12-03T10:00:50Z' },
    { id: 'faster-tie', score: 4500, started_at: '2026-12-03T10:00:00Z', guessed_at: '2026-12-03T10:00:30Z' },
  ];

  assert.deepEqual(
    sortLeaderboardGames(games).map((game) => game.id),
    ['higher-score', 'faster-tie', 'slower-tie', 'lower-score'],
  );
});
