import { useEffect, useState } from 'react';

const medals = ['🥇', '🥈', '🥉'];

function Leaderboard() {
  const [entries, setEntries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchLeaderboard = async () => {
      try {
        const res = await fetch('http://localhost:3001/api/leaderboard', {
          credentials: 'include',
        });
        if (!res.ok) throw new Error('Failed to fetch leaderboard');
        const data = await res.json();
        setEntries(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchLeaderboard();
  }, []);

  if (loading) return <p>Loading leaderboard...</p>;
  if (error) return <p>Error: {error}</p>;

  return (
    <section className="daily-leaderboard">
      <h2>Today's Top Ten</h2>

      {entries.length === 0 ? (
        <p>No scores yet.</p>
      ) : (
        <>
          <ol className="leaderboard-podium" aria-label="Top three players">
            {entries.slice(0, 3).map((entry, index) => (
              <li key={entry.id} className="podium-place" data-rank={index + 1}>
                <span className="podium-medal" role="img" aria-label={`Rank ${index + 1}`}>
                  {medals[index]}
                </span>
                <div className="podium-card">
                  <strong>{entry.username}</strong>
                  <span>{entry.score.toLocaleString()} pts</span>
                </div>
              </li>
            ))}
          </ol>

          {entries.length > 3 && (
            <ol className="leaderboard-standings" start={4} aria-label="Remaining top ten players">
              {entries.slice(3, 10).map((entry, index) => (
                <li key={entry.id}>
                  <span>{index + 4}th</span>
                  <strong>{entry.username}</strong>
                  <span>{entry.score.toLocaleString()} pts</span>
                </li>
              ))}
            </ol>
          )}
        </>
      )}
    </section>
  );
}

export default Leaderboard;
