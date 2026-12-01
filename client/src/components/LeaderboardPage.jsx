import React, { useEffect, useState } from 'react'
import Leaderboard from './Leaderboard'
import Search from './Search'


const LeaderboardPage = () => {

    return (
        <div style={{ padding: "2rem", textAlign: "center" }}>
            <h1>Daily Scores</h1>

            <br></br>
            <Leaderboard />
            <br></br>
            <Search />
            
        </div>
        
    )
}

export default LeaderboardPage;