import { useEffect, useState } from 'react';

function ProtectedRoute({ children }) {
  const [loggedIn, setLoggedIn] = useState('loading');

  useEffect(() => {
    const checkAuth = async () => {
      try {
        const response = await fetch('http://localhost:3001/api/auth/me', {
          credentials: 'include',
        });
        if (!response.ok) {
          throw new Error(`Auth failed (${response.status})`);
        }
        const info = await response.json();
        if (!info) {
          throw new Error('No user data');
        }
        setLoggedIn('true');
      } catch (err) {
        setLoggedIn('false');
      }
    };

    checkAuth();
  }, []);

  if (loggedIn === 'loading') {
    return <p>loading ...</p>;
  }

  if (loggedIn === 'false') {
    return <p>LOG IN or CREATE AN ACCOUNT to access this page.</p>;
  }

  return children;
}

export default ProtectedRoute;