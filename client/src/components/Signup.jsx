import React, { useState } from 'react'
import { useNavigate } from "react-router-dom";

const Signup = () => {

    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [message, setMessage] = useState('');
    const navigate = useNavigate();

    const signup = async (e) => {
        e.preventDefault();
        try {

            const response = await fetch("http://localhost:3001/api/auth/signup", {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ username, pw: password }),
                credentials: 'include',
            });

            if (response.status === 409) {
                setMessage(await response.text());
                return;
            }
            if (!response.ok) throw new Error (`Signup failed with ${response.status}`);
            const data = await response.json();
            if (!data) throw new Error(`Signup failed: Data could not be parsed into JSON.`)
            setMessage(`Logged in as ${data.username}`);
            navigate("/home"); // redirect to home.

        } catch (err) {
            setMessage(`account creation failed! Info: ${err.message}`);
        }
    }

    const errors = [];
    if (! /^.{8,}$/.test(password)) errors.push("Not 8 characters long!");
    if (! /[A-Z]/.test(password)) errors.push("Requires at least one uppercase character!");

    const isValid = errors.length === 0;
    
    return (
        <div style={{ maxWidth: '400px', margin: '50px auto', padding: '20px', border: '1px solid #ccc' }}>
            <h2 id="signup-heading">Signup</h2>
            <form onSubmit={signup} aria-labelledby="signup-heading">
                <div style={{ marginBottom: '10px' }}>
                <label htmlFor="signup-username">Username:</label>
                <input 
                    id="signup-username"
                    type="text" 
                    value={username} 
                    onChange={(e) => setUsername(e.target.value)} 
                    required 
                    style={{ width: '100%', padding: '8px', marginTop: '5px' }}
                />
                </div>
                <div style={{ marginBottom: '15px' }}>
                <label htmlFor="signup-password">Password:</label>
                <input 
                    id="signup-password"
                    type="password" 
                    value={password} 
                    onChange={(e) => setPassword(e.target.value)} 
                    required 
                    style={{ width: '100%', padding: '8px', marginTop: '5px' }}
                />
                {password.length > 0 && errors.length > 0 && (
                    <div>
                        <p>Errors with this:</p>
                        <ul style={{ color: 'red', fontSize: '14px' }}>
                            {errors.map(item => <li key={item}>{item}</li>)}
                        </ul>
                    </div>
                )}
                </div>
                <button disabled={!isValid} type="submit" style={{ width: '100%', padding: '10px', background: '#007BFF', color: '#fff', border: 'none' }}>
                Create an Account
                </button>
            </form>
            {message && <p role="status">{message}</p>}
        </div>
    )
}

export default Signup
