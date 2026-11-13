import React, {useState, useEffect} from 'react'
import { useNavigate } from 'react-router-dom';

const Logout = (username) => {

    const [message, setMessage] = useState("");
    const navigate = useNavigate();

    const onLogout = async (e) => {
        e.preventDefault();

        try {
            const response = await fetch('http://localhost:3001/api/auth/logout', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ username }),
                credentials: 'include'
            });
            if (!response.ok) {
                const details = await response.text();
                throw new Error(`Login failed (${response.status}): ${details}`);
            }

            const data = await response.json();
            if (!data) throw new Error(`parsing data to JSON failed!`);

            setMessage("logged you out successfully! lilbro");
            navigate("/");
        } catch (err) {
            setMessage("Error logging out: " + err.message);
        }
    }

    return (
        <div>
            <button onClick={onLogout}> Log Out</button>
        </div>
    );
}

export default Logout;


/*
router.post('/logout', async (req, res) => {
    const {username} = req.body;
    try {
        if (req.cookies.session) {
            const { data, error } = await supabase
                .from('sessions')
                .delete()
                .eq('token', req.cookies.session);

            if (error) throw error; 
        }

        res.clearCookie('session', cookieOptions);
        res.status(200).json({ message: 'Logged out' });

    } catch (error) {

        console.log(error);
        res.status(500).send('Server error');

    }
});

*/