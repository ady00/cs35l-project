// server/routes/search.js
const express = require('express');
const router = express.Router();

let leaderboard = [
    {username: "Advay12", score: 67}, 
    {username: "TobiasD", score: 40}
];

router.get('/leaderboard/:username', (req, res) => {
    const usernameSearch = req.params.username;
    const match = leaderboard.find( player => player.username === usernameSearch);
    if (!match) {
        res.json("User not found.");
    } else {
        res.json(`Username: ${match.username} | Score: ${match.score}`);
    }
});

module.exports = router;

//justin & woobin
