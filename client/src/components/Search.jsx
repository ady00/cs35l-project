import { useEffect, useState } from 'react';

function Search() {
  const [data, setData] = useState([]); //all of today's players who completed the daily 
  const [searchInput, setSearchInput] = useState(''); //user input in search
  const [activeQuery, setActiveQuery] = useState(''); // actually submitted query. results only update on submit
  const [matches, setMatches] = useState([]); //registered users matching the query, each with a score or null
  const [searchStatus, setSearchStatus] = useState('idle'); // idle, checking, done, error 

  useEffect(() => {
    fetch('/api/leaderboard')
      .then(res => res.json())
      .then(data => setData(data));
  }, []);

  const handleSearch = async (event) => {
    event.preventDefault(); // Prevents page reload on form submit
    const query = searchInput.trim();
    setActiveQuery(query); 
    setMatches([]); 
    setSearchStatus('idle'); //reset anything left over from a previous search 
    if(!query) return; //blank search -  nothing to look up

    setSearchStatus('checking');
    try {
      const res = await fetch(
        // encodeURIComponent keeps special characters from breaking the URL
        `/api/leaderboard/${encodeURIComponent(query)}`,
        { credentials: 'include' } // Sends the session cookie (route uses requireAuth)
      );

      if(!res.ok){
        setSearchStatus('error'); //401, 500, etc
        return;
      }

      const users = await res.json(); //[{ id, username }, ...] aka empty if no matches
      
      //attach today's score if user is on leaderboard, otherwise null (not played)
      const merged = users.map(user =>{
        const entry = data.find(item => item.username === user.username); //exact, case-sensitive
        return { id: user.id, username: user.username, score: entry ? entry.score : null };
      });

      setMatches(merged); 
      setSearchStatus('done'); 
    } catch {
      setSearchStatus('error'); // network failure
    }

  };

  const handleClear = () => {
    setSearchInput('');
    setActiveQuery('');
    setMatches([]); 
    setSearchStatus('idle');
  };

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
        searchStatus === 'checking' ? (
          <p>Searching...</p>
        ) : searchStatus === 'error' ? (
          <p>Something went wrong. Please try again.</p>
        ) : searchStatus === 'done' ? (
          matches.length > 0 ? (
            matches.map(user => (
              <p key = {user.id}>
                {/* score !== null so a score of 0 still shows */}
                {user.score !== null
                  ? `${user.username}: ${user.score}`
                  : `${user.username} has not played the daily yet.`
                }
              </p>
            ))
          ) : (
            <p>No players found.</p>
          )
        ) : null
      )}
    </div>
  );
}

export default Search;