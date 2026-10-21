const express = require("express");
const cors = require("cors");
const leaderboardRouter = require("./routes/leaderboard");
const authRouter = require("./routes/auth");


const app = express();
app.use(cors());
app.use(express.json());

app.get("/health", (req, res) => {
  res.json({ message: "the backend is alive." });
});

app.use("/api/leaderboard", leaderboardRouter);
app.use("/api/auth", authRouter);

app.listen(3000, () => {
    console.log("Student API listening on port 3000");
});
