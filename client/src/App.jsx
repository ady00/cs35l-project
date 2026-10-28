import { useState } from 'react'

import Leaderboard from './Leaderboard'
import Login from './Login'

import heroImg from './assets/hero.png'
import reactLogo from './assets/react.svg'
import viteLogo from './assets/vite.svg'
import './App.css'

function App() {
  const [count, setCount] = useState(0)

  return (
    <>
      <section id="center">

        <div>
          <h1>hi</h1>
          <p>
            welcome to bruin geoguessr
          </p>
        </div>

        {/* 2. Render the leaderboard component here */}
        <Leaderboard />

        <Login />

        
        <button
          type="button"
          className="counter"
          onClick={() => setCount((count) => count + 1)}
        >
          Count is {count}
        </button>
      </section>
      <div className="ticks"></div>
      <section id="spacer"></section>
    </>
  )
}

export default App
