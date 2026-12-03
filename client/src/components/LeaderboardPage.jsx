import Leaderboard from './Leaderboard'
import Search from './Search'

const LeaderboardPage = () => {
    return (
        <main className="leaderboard-page">
            <h1>Daily Scores</h1>
            <Leaderboard />
            <section className="leaderboard-search">
                <Search />
            </section>
        </main>
    )
}

export default LeaderboardPage;
