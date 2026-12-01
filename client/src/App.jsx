import { useState } from 'react'

import ProtectedRoute from './components/ProtectedRoute';

import LeaderboardPage from './components/LeaderboardPage'

import HomePage from './components/HomePage'

import LoginPage from './components/LoginPage'

import ProfilePage from './components/ProfilePage'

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
        <Link to="/">Login</Link> | <Link to="/home">Home</Link> | <Link to="/leaderboard">Leaderboard</Link> |  <Link to="/profile">Profile</Link>
      </nav>

      <Routes>
          <Route path="/" element={<LoginPage />} />
          <Route path="/home" element={<ProtectedRoute><HomePage /></ProtectedRoute>} />
          <Route path="/leaderboard" element={<ProtectedRoute><LeaderboardPage /></ProtectedRoute>} />
          <Route path="/profile" element={<ProtectedRoute><ProfilePage /></ProtectedRoute>} />
        </Routes>
    </BrowserRouter>
  )
}

export default App
