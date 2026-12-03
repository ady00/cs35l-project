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
// ponytail: prod serves client from the same origin, so CORS is only needed in dev
if (process.env.NODE_ENV !== 'production') {
  app.use(cors({
    origin: 'http://localhost:5173',
    credentials: true,
  }));
}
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


// serve the built React app; non-API routes fall through to index.html for React Router
const clientDist = require('path').join(__dirname, '..', 'client', 'dist');
app.use(express.static(clientDist));
app.get('/{*splat}', (req, res) => res.sendFile(require('path').join(clientDist, 'index.html')));

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
    console.log(`now listening on port ${PORT}`);
});
