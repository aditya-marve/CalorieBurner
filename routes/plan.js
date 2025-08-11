const express = require('express');
const router = express.Router();
const Plan = require('../models/Plan');
const User = require('../models/User');

// Middleware to protect routes
function authMiddleware(req, res, next) {
    if (!req.session.userId) {
        return res.redirect('/');
    }
    next();
}

// GET Generate Plan page
router.get('/generate', authMiddleware, (req, res) => {
    res.render('generate', { error: null, result: null });
});

// POST Calculate BMI & Calories
router.post('/generate', authMiddleware, async (req, res) => {
    try {
        const { weight, height, breakfast, lunch, dinner } = req.body;

        const heightMeters = height / 100; // cm to m
        const bmi = (weight / (heightMeters * heightMeters)).toFixed(2);

        // Set target calories based on BMI
        let targetCalories;
        if (bmi < 18.5) targetCalories = 2500;
        else if (bmi < 25) targetCalories = 2300;
        else targetCalories = 2000;

        const totalCalories = Number(breakfast) + Number(lunch) + Number(dinner);
        const difference = targetCalories - totalCalories;

        let message;
        if (difference > 0) {
            message = `You are under your goal by ${difference} calories.`;
        } else if (difference < 0) {
            message = `You exceeded your goal by ${Math.abs(difference)} calories.`;
        } else {
            message = `You hit your calorie goal exactly!`;
        }

        // Save to DB
        const plan = new Plan({
            user: req.session.userId,
            weight,
            height,
            bmi,
            targetCalories,
            breakfast,
            lunch,
            dinner,
            totalCalories
        });
        await plan.save();

        res.render('generate', {
            error: null,
            result: { bmi, targetCalories, totalCalories, message }
        });
    } catch (err) {
        console.error(err);
        res.render('generate', { error: 'Error generating plan', result: null });
    }
});

module.exports = router;
