// client/src/Leaderboard.jsx
import { useEffect, useState } from 'react';

function Leaderboard() {
  const [data, setData] = useState([]);

  useEffect(() => {
    fetch('http://localhost:3001/api/leaderboard')
      .then(res => res.json())
      .then(data => setData(data));
  }, []);

  return (
    <div>
      <h2>Leaderboard</h2>
      {data.map(item => (
        <p key={item.id}>{item.username}: {item.score}</p>
      ))}
    </div>
  );
}

export default Leaderboard;
