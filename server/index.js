const express = require('express');
const cors = require('cors');
require('dotenv').config();

const authRoutes = require('./routes/auth');
const habitRoutes = require('./routes/habits');
const socialRoutes = require('./routes/social');
const mealRoutes = require('./routes/meals');
const workoutRoutes = require('./routes/workouts');
const sleepRoutes = require('./routes/sleep');
const savingsRoutes = require('./routes/savings');

const app = express();

const allowedOrigins = (process.env.CLIENT_URL || 'http://localhost:5173,http://localhost:5174')
  .split(',')
  .map((o) => o.trim().replace(/\/+$/, ''))
  .filter(Boolean);

const corsOptions = {
  origin: (origin, callback) => {
    const cleanOrigin = origin ? origin.replace(/\/+$/, '') : '';
    if (
      !cleanOrigin ||
      allowedOrigins.includes(cleanOrigin) ||
      /^http:\/\/localhost:\d+$/.test(cleanOrigin)
    ) {
      return callback(null, true);
    }
    console.warn('CORS blocked origin:', cleanOrigin, 'Allowed:', allowedOrigins);
    return callback(null, false);
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
};

app.use(cors(corsOptions));
app.use(express.json());

app.get('/', (_req, res) => {
  res.json({ status: 'ok', service: 'habmate-api' });
});

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', service: 'habmate-api' });
});

app.use('/api/auth', authRoutes);
app.use('/api/habits', habitRoutes);
app.use('/api/social', socialRoutes);
app.use('/api/meals', mealRoutes);
app.use('/api/workouts', workoutRoutes);
app.use('/api/sleep', sleepRoutes);
app.use('/api/savings', savingsRoutes);

const PORT = process.env.PORT || 5000;
if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`HabMate API listening on http://localhost:${PORT}`);
  });
}

module.exports = app;
