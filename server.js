require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const session = require('express-session');
const MongoStore = require('connect-mongo');
const bodyParser = require('body-parser');
const path = require('path');

// Routes
const authRoutes = require('./routes/auth');
const planRoutes = require('./routes/plan');

const app = express();

// =====================
// MongoDB Connection
// =====================
mongoose.connect(process.env.MONGO_URI, {
    useNewUrlParser: true,
    useUnifiedTopology: true
})
.then(() => console.log('✅ MongoDB Connected'))
.catch(err => console.error('❌ MongoDB connection error:', err));

// =====================
// Middleware
// =====================
app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));
app.set('view engine', 'ejs');

// =====================
// Sessions
// =====================
app.use(session({
    secret: process.env.SESSION_SECRET || 'secret',
    resave: false,
    saveUninitialized: false,
    store: MongoStore.create({
        mongoUrl: process.env.MONGO_URI
    }),
    cookie: {
        maxAge: 1000 * 60 * 60 // 1 hour
    }
}));

// =====================
// Routes
// =====================
app.use('/', authRoutes);
app.use('/plan', planRoutes);

// Handle 404
app.use((req, res) => {
    res.status(404).send('<h1>404 - Page Not Found</h1>');
});

// =====================
// Start Server
// =====================
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`🚀 Server running on http://localhost:${PORT}`);
});
