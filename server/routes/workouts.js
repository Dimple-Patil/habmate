const express = require('express');
const { query } = require('../db');
const authenticateToken = require('../middleware/auth');

const router = express.Router();
router.use(authenticateToken);

// Get workouts from the last 7 days + weekly count
router.get('/', async (req, res) => {
  try {
    const result = await query(
      `SELECT id, title, duration_mins, calories_burned, workout_date, created_at
       FROM workouts
       WHERE user_id = $1 AND workout_date >= (CURRENT_DATE - 6)
       ORDER BY created_at DESC`,
      [req.user.id]
    );

    res.json({
      workouts: result.rows,
      weeklyCount: result.rows.length,
    });
  } catch (err) {
    console.error('Get workouts error:', err);
    res.status(500).json({ error: 'Failed to load workouts' });
  }
});

// Log a completed workout (+15 XP)
router.post('/', async (req, res) => {
  const { title, duration_mins = 15, calories_burned = 0 } = req.body;
  if (!title || !title.trim()) {
    return res.status(400).json({ error: 'Workout title is required' });
  }

  try {
    const insertRes = await query(
      `INSERT INTO workouts (user_id, title, duration_mins, calories_burned)
       VALUES ($1, $2, $3, $4)
       RETURNING id, title, duration_mins, calories_burned, workout_date, created_at`,
      [
        req.user.id,
        title.trim(),
        Math.max(1, Number(duration_mins) || 15),
        Math.max(0, Number(calories_burned) || 0),
      ]
    );

    const xpRes = await query(
      `UPDATE users
       SET xp = xp + 15
       WHERE id = $1
       RETURNING xp`,
      [req.user.id]
    );

    res.status(201).json({
      workout: insertRes.rows[0],
      xp: xpRes.rows[0].xp,
    });
  } catch (err) {
    console.error('Log workout error:', err);
    res.status(500).json({ error: 'Failed to log workout' });
  }
});

// Delete a logged workout
router.delete('/:id', async (req, res) => {
  const workoutId = Number(req.params.id);
  try {
    const result = await query(
      'DELETE FROM workouts WHERE id = $1 AND user_id = $2 RETURNING id',
      [workoutId, req.user.id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Workout not found' });
    }
    res.json({ deletedId: workoutId });
  } catch (err) {
    console.error('Delete workout error:', err);
    res.status(500).json({ error: 'Failed to delete workout' });
  }
});

module.exports = router;
