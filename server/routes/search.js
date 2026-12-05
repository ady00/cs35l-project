// server/routes/search.js
const express = require('express');
const router = express.Router();
const { supabase } = require('../supabase');
const { requireAuth } = require("../middleware/requireAuth");

//returns every registered user whose username contains the search text 
router.get('/leaderboard/:username', requireAuth, async (req, res) => {
    const {username} = req.params;

    if(!username || !username.trim()) {
       return res.status(400).send('Username required'); 
    }

    try{
        // %text% = contains match, ilike = ignore case
        // limit keeps a short search from returning the whole table (like a single character)
        const {data, error} = await supabase
            .from('users')
            .select('id, username')
            .ilike('username', `%${username.trim()}%`)
            .limit(10); //10 rows

        if(error) throw error; 


        res.status(200).json(data); // 200 with a list, could be empty, not 404, when nobody matches
    }catch (error) {
        console.error(error); 
        res.status(500).json({error: "Server error during search"}); 
    }

});

module.exports = router;

//justin & woobin
