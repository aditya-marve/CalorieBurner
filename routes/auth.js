const express = require('express');
const router = express.Router();
const User = require('../models/User');

// GET Login/Register page
router.get('/', (req, res) => {
    if (req.session.userId) {
        return res.redirect('/plan/generate');
    }
    res.render('login', { error: null });
});

// POST Register
router.post('/register', async (req, res) => {
    const { name, email, password } = req.body;
    try {
        let user = await User.findOne({ email });
        if (user) {
            return res.render('login', { error: 'User already exists' });
        }
        user = new User({ name, email, password });
        await user.save();
        req.session.userId = user._id;
        res.redirect('/plan/generate');
    } catch (err) {
        console.error(err);
        res.render('login', { error: 'Registration failed' });
    }
});

// POST Login
router.post('/login', async (req, res) => {
    const { email, password } = req.body;
    try {
        const user = await User.findOne({ email });
        if (!user) {
            return res.render('login', { error: 'Invalid credentials' });
        }
        const isMatch = await user.matchPassword(password);
        if (!isMatch) {
            return res.render('login', { error: 'Invalid credentials' });
        }
        req.session.userId = user._id;
        res.redirect('/plan/generate');
    } catch (err) {
        console.error(err);
        res.render('login', { error: 'Login failed' });
    }
});

// Logout
router.get('/logout', (req, res) => {
    req.session.destroy(() => {
        res.redirect('/');
    });
});

module.exports = router;
