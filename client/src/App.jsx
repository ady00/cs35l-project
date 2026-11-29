import { useState } from 'react'

import Leaderboard from './components/Leaderboard'
import LeaderboardPage from './components/LeaderboardPage'
import Login from './components/Login'
import HomePage from './components/HomePage'
import Signup from './components/Signup'
import LoginPage from './components/LoginPage'

import heroImg from './assets/hero.png'
import reactLogo from './assets/react.svg'
import viteLogo from './assets/vite.svg'
import { BrowserRouter, Routes, Route, Link } from 'react-router-dom';

import './App.css'

function App() {
  const [count, setCount] = useState(0)

  return (
    <BrowserRouter>
      <nav>
        <Link to="/">Login</Link> | <Link to="/home">Home</Link> | <Link to="/leaderboard">Leaderboard</Link>
      </nav>

      <Routes>
        <Route path="/" element={<LoginPage />} />
        <Route path="/home" element={<HomePage />} /> 
        <Route path="/leaderboard" element={<LeaderboardPage />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
