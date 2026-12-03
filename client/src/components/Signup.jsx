import { useState } from 'react'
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
    if (!/^.{8,}$/.test(password)) errors.push('Not 8 characters long!');
    if (!/[A-Z]/.test(password)) errors.push('Requires at least one uppercase character!');

    const isValid = errors.length === 0;
    const showPasswordErrors = password.length > 0 && !isValid;
    
    return (
        <section className="auth-section auth-section--signup">
            <h2 id="signup-heading">Create an account</h2>
            <form onSubmit={signup} aria-labelledby="signup-heading">
                <div className="auth-field">
                    <label htmlFor="signup-username">Username</label>
                    <input
                        id="signup-username"
                        type="text"
                        autoComplete="username"
                        value={username}
                        onChange={(e) => setUsername(e.target.value)}
                        required
                    />
                </div>
                <div className="auth-field">
                    <label htmlFor="signup-password">Password</label>
                    <input
                        id="signup-password"
                        type="password"
                        autoComplete="new-password"
                        aria-describedby={showPasswordErrors ? 'signup-password-errors' : undefined}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                    />
                    {showPasswordErrors && (
                        <ul id="signup-password-errors" className="text-xs">
                            {errors.map((error) => <li key={error}>{error}</li>)}
                        </ul>
                    )}
                </div>
                <button disabled={!isValid} type="submit">Create account</button>
            </form>
            {message && <p className="auth-status" role="status">{message}</p>}
        </section>
    )
}

export default Signup
