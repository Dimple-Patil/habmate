const express = require('express');
const { sql, getPool } = require('../db');
const authenticateToken = require('../middleware/auth');

const router = express.Router();
router.use(authenticateToken);

// Get workouts from the last 7 days + weekly count
router.get('/', async (req, res) => {
  try {
    const pool = await getPool();
    const result = await pool
      .request()
      .input('user_id', sql.Int, req.user.id)
      .query(
        `SELECT id, title, duration_mins, calories_burned, workout_date, created_at
         FROM dbo.workouts
         WHERE user_id = @user_id AND workout_date >= DATEADD(DAY, -6, CAST(GETDATE() AS DATE))
         ORDER BY created_at DESC`
      );

    res.json({
      workouts: result.recordset,
      weeklyCount: result.recordset.length,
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
    const pool = await getPool();
    const insertRes = await pool
      .request()
      .input('user_id', sql.Int, req.user.id)
      .input('title', sql.NVarChar, title.trim())
      .input('duration_mins', sql.Int, Math.max(1, Number(duration_mins) || 15))
      .input('calories_burned', sql.Int, Math.max(0, Number(calories_burned) || 0))
      .query(
        `INSERT INTO dbo.workouts (user_id, title, duration_mins, calories_burned)
         OUTPUT INSERTED.id, INSERTED.title, INSERTED.duration_mins, INSERTED.calories_burned, INSERTED.workout_date, INSERTED.created_at
         VALUES (@user_id, @title, @duration_mins, @calories_burned)`
      );

    const xpRes = await pool
      .request()
      .input('user_id', sql.Int, req.user.id)
      .query(
        `UPDATE dbo.users
         SET xp = xp + 15
         OUTPUT INSERTED.xp
         WHERE id = @user_id`
      );

    res.status(201).json({
      workout: insertRes.recordset[0],
      xp: xpRes.recordset[0].xp,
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
    const pool = await getPool();
    const result = await pool
      .request()
      .input('id', sql.Int, workoutId)
      .input('user_id', sql.Int, req.user.id)
      .query('DELETE FROM dbo.workouts OUTPUT DELETED.id WHERE id = @id AND user_id = @user_id');

    if (result.recordset.length === 0) {
      return res.status(404).json({ error: 'Workout not found' });
    }
    res.json({ deletedId: workoutId });
  } catch (err) {
    console.error('Delete workout error:', err);
    res.status(500).json({ error: 'Failed to delete workout' });
  }
});

module.exports = router;
