import React, { useEffect, useState } from 'react'
import Logout from './Logout'

function ProfilePage() {
  const [data, setData] = useState(null);
  const [stats, setStats] = useState({
    highestScore: null,
    todaysDailyScore: null,
    highestScoreTime: null,
    todaysDailyTime: null,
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
        setData(meData.user || meData);

        setStats({
          highestScore: profileData.highestScore ?? null,
          todaysDailyScore: profileData.todaysDailyScore ?? null,
          highestScoreTime: profileData.highestScoreTime ?? null,
          todaysDailyTime: profileData.todaysDailyTime ?? null,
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
      <h1>{data?.username}</h1>

      <div>
        <h2>Your Stats</h2>
        <p>
          <strong>Today&apos;s Daily Score:</strong>{' '}
          {stats.todaysDailyScore !== null
            ? stats.todaysDailyScore
            : 'Not played yet'}
        </p>
        <p>Time Taken: {stats.todaysDailyTime != null ? `${(stats.todaysDailyTime / 1000).toFixed(1)}s` : 'Not played yet'}</p>
        <p>
          <strong>Highest Score:</strong>{' '}
          {stats.highestScore !== null
            ? stats.highestScore
            : 'No games played yet'}
        </p>
        <p>Time Taken: {stats.highestScoreTime !== null ? `${(stats.highestScoreTime / 1000).toFixed(1)}s` : 'Not played yet'}</p>
      </div>
      <br></br>
      <div>
        <h2>User info</h2>
        <p>
          <p>Username: {data?.username}</p>
          <p>User ID: {data?.id}</p>
        </p>
      </div>
      <br></br>
        <Logout />
    </div>
  );
}

export default ProfilePage;