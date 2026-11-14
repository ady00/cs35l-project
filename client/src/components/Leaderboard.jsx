// client/src/Leaderboard.jsx
import { useEffect, useState } from 'react';

function Leaderboard() {
  const [data, setData] = useState([]);
  const [searchInput, setSearchInput] = useState('');
  const [activeQuery, setActiveQuery] = useState('');

  useEffect(() => {
    fetch('http://localhost:3001/api/leaderboard')
      .then(res => res.json())
      .then(data => setData(data));
  }, []);

  const handleSearch = (event) => {
    event.preventDefault(); // Prevents page reload on form submit
    setActiveQuery(searchInput.trim());
  };

  const handleClear = () => {
    setSearchInput('');
    setActiveQuery('');
  };

  // filter usernames 
  const filteredData = data.filter(item =>
    item.username.toLowerCase().includes(activeQuery.toLowerCase())
  );

  return (
    <div>
      <h2>Leaderboard</h2>

      <form onSubmit={handleSearch}>
        <input
          type="text"
          placeholder="Search username..."
          value={searchInput}
          onChange={(event) => setSearchInput(event.target.value)}
        />
        <button type="submit">Search</button>
        {activeQuery && (
          <button type="button" onClick={handleClear}>Clear</button>
        )}
      </form>

      {filteredData.length > 0 ? (
        filteredData.map(item => (
          <p key={item.id}>{item.username}: {item.score}</p>
        ))
      ) : (
        <p>No players found.</p>
      )}
    </div>
  );
}

export default Leaderboard;