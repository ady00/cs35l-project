function sortLeaderboardGames(games) {
  return games.sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    const timeA = new Date(a.guessed_at) - new Date(a.started_at);
    const timeB = new Date(b.guessed_at) - new Date(b.started_at);
    return timeA - timeB;
  });
}

module.exports = { sortLeaderboardGames };
