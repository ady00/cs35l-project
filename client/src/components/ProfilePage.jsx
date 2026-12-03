import { useEffect, useState } from 'react'
import Logout from './Logout'

function formatTime(milliseconds) {
  return milliseconds == null ? 'Not available' : `${(milliseconds / 1000).toFixed(1)}s`;
}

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
          fetch('/api/auth/me', {
            credentials: 'include',
          }),
          fetch('/api/profile', {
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
    <main className="profile-page">
      <header>
        <h1>{data?.username}</h1>
        <p className="profile-user-id">User ID: {data?.id}</p>
      </header>

      <div className="profile-results">
        <section aria-labelledby="profile-daily-heading">
          <h2 id="profile-daily-heading">Today&apos;s daily</h2>
          <dl>
            <div>
              <dt>Score</dt>
              <dd>{stats.todaysDailyScore?.toLocaleString() ?? 'Not played yet'}</dd>
            </div>
            <div>
              <dt>Time taken</dt>
              <dd>{formatTime(stats.todaysDailyTime)}</dd>
            </div>
          </dl>
        </section>

        <section aria-labelledby="profile-best-heading">
          <h2 id="profile-best-heading">Personal best</h2>
          <dl>
            <div>
              <dt>Highest score</dt>
              <dd>{stats.highestScore?.toLocaleString() ?? 'No games played yet'}</dd>
            </div>
            <div>
              <dt>Time taken</dt>
              <dd>{formatTime(stats.highestScoreTime)}</dd>
            </div>
          </dl>
        </section>
      </div>

      <Logout />
    </main>
  );
}

export default ProfilePage;
