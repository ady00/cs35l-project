import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

const Logout = () => {
    const [message, setMessage] = useState('');
    const navigate = useNavigate();

    const onLogout = async () => {
        try {
            const response = await fetch('/api/auth/logout', {
                method: 'POST',
                credentials: 'include',
            });

            if (!response.ok) {
                const details = await response.text();
                throw new Error(`Logout failed (${response.status}): ${details}`);
            }

            await response.json();
            setMessage('Logged out successfully.');
            navigate('/');
        } catch (err) {
            setMessage(`Error logging out: ${err.message}`);
        }
    };

    return (
        <div>
            <button type="button" onClick={onLogout}>Log Out</button>
            {message && <p role="status">{message}</p>}
        </div>
    );
};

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