import React, { useEffect, useState } from 'react'
import { useNavigate } from "react-router-dom";
import Leaderboard from './Leaderboard'
import Logout from './Logout'
import GamePlayer from './GamePlayer';

const HomePage = () => {
    const [loggedIn, setLoggedIn] = useState("loading");
    const [data, setData] = useState(null);
    const navigate = useNavigate();
    // TODO: add functions for handleLogout()

    useEffect(() => {
        const checkAuth = async () => {
            try {
                const response = await fetch("http://localhost:3001/api/auth/me", {
                    credentials: 'include'
                })
                if (!response.ok) {
                    const details = await response.text();
                    throw new Error(`Login failed (${response.status}): ${details}`);
                }
                const info = await response.json();
                if (!info) {
                    throw new Error('Something went wong');
                }
                setData(info);
                setLoggedIn("true");

            } catch (err) {
                setLoggedIn("false");
            }
        };
        checkAuth();
    }, []);

    if (loggedIn === "loading") {
        return <p>loading ...</p>
    }
    if (loggedIn === "false") {
        return <p>LOG IN or CREATE AN ACCOUNT to access this page.</p>
    }

    return (
        <div style={{ padding: "2rem", textAlign: "center" }}>
            <h1>Welcome to UCLAGuessr!</h1>
            <p>You have successfully authenticated.</p>
            <p>username: {data.username}</p>
            <p>user id: {data.id}</p>
            <br></br>
            <h2>Practice your UCLA geography skills or </h2>
            <h2>compete with others in the daily challenge!</h2>

            <br></br>
            <GamePlayer />

            <Logout />
            
        </div>
        
    )
}

export default HomePage