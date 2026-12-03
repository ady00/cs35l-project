import React, { useEffect, useState } from 'react';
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
        <div style={{ maxWidth: '400px', margin: '50px auto', padding: '20px', border: '1px solid #ccc' }}>
            <h2 id="login-heading">Login</h2>
            <form onSubmit={handleSubmit} aria-labelledby="login-heading">
                <div style={{ marginBottom: '10px' }}>
                <label htmlFor="login-username">Username:</label>
                <input 
                    id="login-username"
                    type="text" 
                    value={username} 
                    onChange={(e) => setUsername(e.target.value)} 
                    required 
                    style={{ width: '100%', padding: '8px', marginTop: '5px' }}
                />
                </div>
                <div style={{ marginBottom: '15px' }}>
                <label htmlFor="login-password">Password:</label>
                <input 
                    id="login-password"
                    type="password" 
                    value={password} 
                    onChange={(e) => setPassword(e.target.value)} 
                    required 
                    style={{ width: '100%', padding: '8px', marginTop: '5px' }}
                />
                </div>
                <button type="submit" style={{ width: '100%', padding: '10px', background: '#007BFF', color: '#fff', border: 'none' }}>
                Sign In
                </button>
            </form>
            {message && <p role="status">{message}</p>}
        </div>
    );
}

export default Login;