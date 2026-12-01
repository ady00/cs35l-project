import React, { useEffect, useState } from 'react'
import Logout from './Logout'

function ProfilePage() {
  const [username, setUsername] = useState('');
  const [stats, setStats] = useState({
    highestScore: null,
    todaysDailyScore: null,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const loadProfile = async () => {
      try {
        const [meRes, profileRes] = await Promise.all([
          fetch('http://localhost:3001/api/auth/me', {
            credentials: 'include',
          }),
          fetch('http://localhost:3001/api/profile', {
            credentials: 'include',
          }),
        ]);

        if (!meRes.ok || !profileRes.ok) {
          throw new Error('Failed to load profile data');
        }

        const meData = await meRes.json();
        const profileData = await profileRes.json();

        setUsername(meData.username || meData.user?.username || 'Player');
        setStats({
          highestScore: profileData.highestScore,
          todaysDailyScore: profileData.todaysDailyScore,
        });
      } catch (err) {
        console.error(err);
        setError('Could not load your profile right now.');
      } finally {
        setLoading(false);
      }
    };

    loadProfile();
  }, []);

  if (loading) {
    return <p>Loading profile...</p>;
  }

  if (error) {
    return <p>{error}</p>;
  }

  return (
    <div>
      <h1>Welcome, {username}!</h1>

      <div>
        <h2>Your Stats</h2>
        <p>
          <strong>Today&apos;s Daily Score:</strong>{' '}
          {stats.todaysDailyScore !== null
            ? stats.todaysDailyScore
            : 'Not played yet'}
        </p>
        <p>
          <strong>Highest Score:</strong>{' '}
          {stats.highestScore !== null
            ? stats.highestScore
            : 'No games played yet'}
        </p>
      </div>
      <br></br>
        <Logout />
    </div>
  );
}

export default ProfilePage;