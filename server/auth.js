// server/auth.js
const express = require('express');
const router = express.Router();

let users = {
    "user1": {
        "username": "user1",
        "password": "password1"
    },
    "user2": {
        "username": "user2",
        "password": "password2"
    }
    
};

router.post('/login', (req, res) => {
    const {username, pw} = req.body;
    if (!(username in users)) {
        res.status(404).send("User does not exist");
        return;
    }
    const real_pass = users.username.password;
    if (real_pass !== pw) {
        res.status(401).send("Incorrect password");
        return;
    }


    res.status(200).json({message: "Approved", username: username, password: pw});
});


router.post('/logout', (req, res) => {
    const {username} = req.body;
    if (!(username in users)) {
        res.status(404).send("User does not exist");
        return;
    }

    res.status(200).json({message: "Logged out", username: username});
});

router.post('/signup', (req, res) => {
    const {username, pw} = req.body;
    if (username in users) {
        res.status(401).send("User already exists");
        return;
    }
    users[username] = {username: username, password: pw}
    res.status(200).json({message: "Account created!", username: username, password: pw});
});

module.exports = router;