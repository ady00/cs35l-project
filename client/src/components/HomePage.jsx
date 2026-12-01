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
        <div style={{ padding: "2rem", textAlign: "center" }}>
            <h1>Welcome to UCLAGuessr {data.username}!</h1>
            <br></br>
            <h2>Practice your UCLA geography skills or </h2>
            <h2>compete with others in the daily challenge!</h2>

            <br></br>
            <GamePlayer />
            
        </div>
        
    )
}

export default HomePage