require('dotenv').config({ path: require('path').join(__dirname, '..', '.env') }); // fancy way of finding .env
const express = require('express');
const cors = require('cors');
const cookieParser = require('cookie-parser');
const { supabase } = require('./supabase');
const leaderboardRouter = require('./routes/leaderboard');
const authRouter = require('./routes/auth');
const gameRouter = require('./routes/games');
const profileRouter = require('./routes/profile');
const searchRouter = require('./routes/search');

console.log("are we loaded? ", Boolean(process.env.SUPABASE_URL && process.env.SUPABASE_SECRET_KEY))

const app = express();
app.use(cors({
  origin: 'http://localhost:5173',
  credentials: true,
}));
app.use(express.json());
app.use(cookieParser());

app.get('/health', async (req, res) => {
  try {
    const { count, error } = await supabase
      .from('users')
      .select('*', { count: 'exact', head: true });

      res.json({ message: 'The backend is alive', users: count });

    if (error) throw error;
  } catch (error) {
    console.log(error);
    res.status(501).send("server error!")
  }
});

app.use("/api/leaderboard", leaderboardRouter);
app.use("/api", searchRouter);
app.use("/api/auth", authRouter);


app.use("/api/games", gameRouter);
app.use("/api/profile", profileRouter);


app.listen(3001, () => {
    console.log("now listening on port 3001");
});
