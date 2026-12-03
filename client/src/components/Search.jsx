import { useEffect, useState } from 'react';

function Search() {
  const [data, setData] = useState([]); //all of today's players who completed the daily 
  const [searchInput, setSearchInput] = useState(''); //user input in search
  const [activeQuery, setActiveQuery] = useState(''); // actually submitted query. results only update on submit
  const [userStatus, setUserStatus] = useState(null); //holds status of if user exists

  useEffect(() => {
    fetch('http://localhost:3001/api/leaderboard')
      .then(res => res.json())
      .then(data => setData(data));
  }, []);

  const handleSearch = async (event) => {
    event.preventDefault(); // Prevents page reload on form submit
    const query = searchInput.trim();
    setActiveQuery(searchInput.trim());
    setUserStatus(null);  //reset any status left over from previous search
    if(!query) return; //blank search -  nothing to look up

    // If anyone on today's leaderboard matches, we can show them directly and skip server check
    const hasMatches = data.some(item =>
      item.username.toLowerCase().includes(query.toLowerCase())
    );
    if (hasMatches) return;

    //no leaderboard match so ask server 
    setUserStatus('checking');
    try {
      const res = await fetch(
        // encodeURIComponent keeps special characters from breaking the URL
        `http://localhost:3001/api/leaderboard/${encodeURIComponent(query)}`,
        { credentials: 'include' } // Sends the session cookie (route uses requireAuth)
      );

      if (res.ok) setUserStatus('not_played'); // 200: user exists, but isn't on today's leaderboard
      else if (res.status === 404) setUserStatus('not_found'); // 404: no such username
      else setUserStatus('error'); // 401/500/etc
    } catch {
      setUserStatus('error'); // network failure
    }

  };

  const handleClear = () => {
    setSearchInput('');
    setActiveQuery('');
    setUserStatus(null);
  };

  // filter usernames only after search has been submitted
  const filteredData = activeQuery 
    ? data.filter(item => item.username.toLowerCase().includes(activeQuery.toLowerCase())) 
    : [];

  return (
    <div>
      <h2>Search for a player</h2>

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
      {activeQuery && (
        filteredData.length > 0 ? (
          filteredData.map(item => (
            <p key={item.id}>{item.username}: {item.score}</p>
          ))
        ) : userStatus === 'checking' ? (
          <p>Searching...</p>
        ) : userStatus === 'not_played' ? (
          <p>{activeQuery} has not played the daily yet.</p>
        ) : userStatus === 'not_found' ? (
          <p>No players found.</p>
        ) : userStatus === 'error' ? (
          <p>Something went wrong. Please try again.</p>
        ) : null
      )}
    </div>
  );
}

export default Search;