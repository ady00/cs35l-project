import Signup from './Signup'
import Login from './Login'

const LoginPage = () => {
    return (
        <main className="auth-page">
            <h1>UCLAGuessr</h1>
            <div className="auth-panel">
                <Login />
                <Signup />
            </div>
        </main>
    )
}

export default LoginPage
