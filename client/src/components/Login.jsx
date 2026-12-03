import { useState } from 'react';
import { useNavigate } from "react-router-dom";

function Login() {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [message, setMessage] = useState('');
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setMessage('');

        try {
            const response = await fetch('http://localhost:3001/api/auth/login', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ username, pw: password }),
                credentials: 'include',
            });
            if (!response.ok) {
                const details = await response.text();
                throw new Error(`Login failed (${response.status}): ${details}`);
            }

            const data = await response.json();

            if (!data) {
                throw new Error('Something went wong');
            }

            setMessage(`Logged in as ${data.username}`);
            navigate("/home"); 
        
        // Optional: Redirect user to dashboard here
        } catch (err) {
            setMessage(err instanceof Error ? err.message : 'Login request failed');
        }
    };

    return (
        <section className="auth-section">
            <h2 id="login-heading">Sign in</h2>
            <form onSubmit={handleSubmit} aria-labelledby="login-heading">
                <div className="auth-field">
                    <label htmlFor="login-username">Username</label>
                    <input
                        id="login-username"
                        type="text"
                        autoComplete="username"
                        value={username}
                        onChange={(e) => setUsername(e.target.value)}
                        required
                    />
                </div>
                <div className="auth-field">
                    <label htmlFor="login-password">Password</label>
                    <input
                        id="login-password"
                        type="password"
                        autoComplete="current-password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                    />
                </div>
                <button type="submit">Sign in</button>
            </form>
            {message && <p className="auth-status" role="status">{message}</p>}
        </section>
    );
}

export default Login;
