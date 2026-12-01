import React from 'react'
import Signup from './Signup'
import Login from './Login'

const LoginPage = () => {
    return (
    <div>
        <h1>UCLAGuessr</h1>
        <Login />
        <div className = "p-3"></div>
        <Signup />
    </div>
    
    )
}

export default LoginPage