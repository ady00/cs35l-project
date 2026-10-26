require('dotenv').config({ path: require('path').join(__dirname, '..', '.env') }); // fancy way of finding .env
const express = require("express");
const cors = require("cors");
const { pool } = require('./db');
const cookieParser = require('cookie-parser');
const leaderboardRouter = require("./routes/leaderboard");
const authRouter = require("./routes/auth");

console.log("are we loaded? ", Boolean(process.env.DATABASE_URL))


const app = express();
app.use(cors());
app.use(express.json());
app.use(cookieParser());

app.get('/health', async (req, res) => {
  const { rows } = await pool.query('select now() as db_time');
  res.json({time: rows[0], message: "The backend is alive"});
});

app.use("/api/leaderboard", leaderboardRouter);
app.use("/api/auth", authRouter);

app.listen(3000, () => {
    console.log("now listening on port 3000");
});
