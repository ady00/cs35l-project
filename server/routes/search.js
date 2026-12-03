// server/routes/search.js
const express = require('express');
const router = express.Router();
const { supabase } = require('../supabase');
const { requireAuth } = require("../middleware/requireAuth");

router.get('/leaderboard/:username', requireAuth, async (req, res) => {
    const {username} = req.params;

    if(!username || !username.trim()) {
       return res.status(400).send('Username required'); 
    }

    try{
        const {data, error} = await supabase
            .from('users')
            .select('id, username')
            .ilike('username', username.trim())
            .maybeSingle(); 

        if(error) throw error; 
        if(!data) return res.status(404).send('Username does not exist'); 


        res.status(200).json({ username: data.username });
    }catch (error) {
        console.error(error); 
        res.status(500).json({error: "Server error during serach"}); 
    }

});

module.exports = router;

//justin & woobin
