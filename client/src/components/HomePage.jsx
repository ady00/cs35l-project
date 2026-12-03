import React, { useEffect, useState } from 'react'
import GamePlayer from './GamePlayer';

const HomePage = () => {
    const [data, setData] = useState(null);

    useEffect(() => {
        const fetchUser = async () => {
        const response = await fetch('http://localhost:3001/api/auth/me', {
            credentials: 'include',
        });
        if (response.ok) {
            const info = await response.json();
            setData(info);
        }
        };

        fetchUser();
    }, []);

    if (!data) {
        return <p>Loading...</p>;
    }

    return (
        <main className="home-page">
            <header className="home-intro">
                <h1>Welcome to UCLAGuessr</h1>
                <p className="home-greeting">Hi, {data.username}!</p>
                <p>Practice your UCLA geography skills or compete with others in the daily challenge.</p>
            </header>
            <GamePlayer />
        </main>
    )
}

export default HomePage
