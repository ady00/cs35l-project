import { useEffect, useState } from 'react';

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
    <div>
      <h2>Today's Top Ten</h2>

      {entries.length === 0 ? (
        <p>No scores yet.</p>
      ) : (
        
        <table className="mx-auto text-left border-collapse">
          <thead>
            <tr>
              <th className="px-8 py-2">Rank</th>
              <th className="px-8 py-2">Player</th>
              <th className="px-8 py-2 text-right">Score</th>
            </tr>
          </thead>
          <tbody>
            {entries.slice(0, 10).map((entry, index) => ( // cuts off leaderbaord at top ten but makes sure search has access to all scores
              <tr key={entry.id}>
                <td className="px-8 py-2">{index + 1}</td>
                <td className="px-8 py-2">{entry.username}</td>
                <td className="px-8 py-2 text-right">{entry.score}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}

export default Leaderboard;