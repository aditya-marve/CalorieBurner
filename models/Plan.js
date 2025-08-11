const mongoose = require('mongoose');

const PlanSchema = new mongoose.Schema({
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    weight: Number,
    height: Number,
    bmi: Number,
    targetCalories: Number,
    breakfast: Number,
    lunch: Number,
    dinner: Number,
    totalCalories: Number,
    date: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Plan', PlanSchema);
