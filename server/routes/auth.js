const express = require('express');
const router = express.Router();
const bcrypt = require('bcrypt');
const crypto = require('crypto');
const { supabase } = require('../supabase');
const { requireAuth } = require("../middleware/requireAuth");

const cookieOptions = {
  httpOnly: true,
  sameSite: 'lax',
  secure: process.env.NODE_ENV === 'production',
  maxAge: 30 * 24 * 60 * 60 * 1000, // 30 days
};

async function startSession(res, userId) {
  const token = crypto.randomBytes(32).toString('hex');
  const { error } = await supabase.from('sessions').insert({ token, user_id: userId });
  if (error) throw error;
  res.cookie('session', token, cookieOptions);
}

router.post('/login', async (req, res) => {
    const {username, pw} = req.body;
    if (!username || !pw) return res.status(400).send('Username and password NEEDED');

    try {
        const {data, error} = await supabase
            .from('users')
            .select('id, username, password_hash')
            .eq('username', username)
            .maybeSingle();

        if (error) throw error; // uh 
        const valid = data && await bcrypt.compare(pw, data.password_hash);
        if (!valid) return res.status(401).send("username/password does not match or DNE");

        await startSession(res, data.id); // build a session cookie for them
        res.status(200).json({ message: 'Approved', username: data.username, id: data.id });

    } catch (error) {
        console.log(error);
        res.status(500).send('Server error');
    }
});


router.post('/logout', async (req, res) => {
    const {username} = req.body;
    try {

        if (req.cookies.session) {
            const { data, error } = await supabase
                .from('sessions')
                .delete()
                .eq('token', req.cookies.session);

            if (error) throw error; 
        }

        res.clearCookie('session', cookieOptions);
        res.status(200).json({ message: 'Logged out' });

    } catch (error) {

        console.log(error);
        res.status(500).send('Server error');

    }
});

router.post('/signup', async (req, res) => {
    const {username, pw} = req.body;
    if (!username || !pw || pw.length < 8) {
        return res.status(400).send('Username required; password must be 8-72 characters');
    }
    try {
        const password_hash = await bcrypt.hash(pw, 12);
        const {data, error} = await supabase
            .from('users')
            .insert({ username, password_hash })
            .select('id, username')
            .single();

        if (error?.code === '23505') {
            return res.status(409).send('username already taken. please choose another one.');
        }
        if (error) throw error; // general error case

        await startSession(res, data.id);
        res.status(200).json({ message: 'Created', username: data.username });

    } catch (error) {
        console.log(error);
        res.status(500).send('Server error');
    }    
});

router.get('/me', requireAuth, (req, res) => {
  res.json({ username: req.user.username, id: req.user.id });
});

module.exports = router;
