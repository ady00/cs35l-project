const { supabase } = require('../supabase');

/*
   this function reads the session cookie and ensures the 
   user is actually logged in before proceeding to 
   other routes (i.e the game, leaderboard, etc) 
*/

async function requireAuth(req, res, next) {
  const token = req.cookies.session;
  if (!token) return res.status(401).send('Not logged in');

  try {
    const { data: session, error } = await supabase
      .from('sessions')
      .select('users(id, username)')
      .eq('token', token)
      .gt('expires_at', new Date().toISOString()) // greater than check
      .maybeSingle(); // returns as JSON
    if (error) throw error;
    if (!session) return res.status(401).send('Session expired, please log in again');

    req.user = session.users; // { id, username }
    next();
  } catch (err) {
    console.error(err);
    res.status(500).send('Server error');
  }
}

module.exports = { requireAuth };



