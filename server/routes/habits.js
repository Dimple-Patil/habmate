const express = require('express');
const { query } = require('../db');
const authenticateToken = require('../middleware/auth');

const router = express.Router();
router.use(authenticateToken);

// Get all habits for the logged-in user (auto-resetting completed_today if last_completed_date < today)
router.get('/', async (req, res) => {
  try {
    await query(
      `UPDATE habits
       SET completed_today = FALSE
       WHERE user_id = $1
         AND completed_today = TRUE
         AND (last_completed_date IS NULL OR last_completed_date < CURRENT_DATE)`,
      [req.user.id]
    );

    const result = await query(
      `SELECT id, title, category, streak, completed_today, last_completed_date, created_at,
              CASE WHEN streak >= 7 THEN capsule_note ELSE NULL END AS capsule_note,
              CASE WHEN capsule_note IS NOT NULL AND LENGTH(capsule_note) > 0 THEN TRUE ELSE FALSE END AS has_capsule
       FROM habits
       WHERE user_id = $1
       ORDER BY created_at DESC`,
      [req.user.id]
    );

    res.json({ habits: result.rows });
  } catch (err) {
    console.error('Get habits error:', err);
    res.status(500).json({ error: 'Failed to load habits' });
  }
});

// Create a new habit
router.post('/', async (req, res) => {
  const { title, category = 'General', capsule_note = null } = req.body;
  if (!title || !title.trim()) {
    return res.status(400).json({ error: 'Habit title is required' });
  }

  const cleanNote = capsule_note && capsule_note.trim() ? capsule_note.trim() : null;

  try {
    const result = await query(
      `INSERT INTO habits (user_id, title, category, capsule_note)
       VALUES ($1, $2, $3, $4)
       RETURNING id, title, category, streak, completed_today, last_completed_date, created_at,
                 (capsule_note IS NOT NULL) AS has_capsule`,
      [req.user.id, title.trim(), category.trim(), cleanNote]
    );

    res.status(201).json({ habit: result.rows[0] });
  } catch (err) {
    console.error('Create habit error:', err);
    res.status(500).json({ error: 'Failed to create habit' });
  }
});

// Toggle habit completion for today
router.patch('/:id/toggle', async (req, res) => {
  const habitId = Number(req.params.id);
  try {
    const existing = await query(
      'SELECT id, streak, completed_today FROM habits WHERE id = $1 AND user_id = $2',
      [habitId, req.user.id]
    );

    const habit = existing.rows[0];
    if (!habit) {
      return res.status(404).json({ error: 'Habit not found' });
    }
    if (habit.completed_today) {
      return res.status(400).json({ error: 'Habit already completed today' });
    }

    const nextCompleted = true;
    const nextStreak = habit.streak + 1;

    const result = await query(
      `UPDATE habits
       SET completed_today = $1,
           streak = $2,
           last_completed_date = CASE WHEN $1 THEN CURRENT_DATE ELSE last_completed_date END
       WHERE id = $3 AND user_id = $4
       RETURNING id, title, category, streak, completed_today, last_completed_date, created_at`,
      [nextCompleted, nextStreak, habitId, req.user.id]
    );

    await query(
      `INSERT INTO habit_logs (habit_id, user_id, completed_date)
       VALUES ($1, $2, CURRENT_DATE)
       ON CONFLICT (habit_id, completed_date) DO NOTHING`,
      [habitId, req.user.id]
    );

    const xpDelta = nextCompleted ? 10 : -10;
    const xpResult = await query(
      `UPDATE users
       SET xp = GREATEST(0, xp + $1)
       WHERE id = $2
       RETURNING xp`,
      [xpDelta, req.user.id]
    );

    res.json({ habit: result.rows[0], xp: xpResult.rows[0].xp });
  } catch (err) {
    console.error('Toggle habit error:', err);
    res.status(500).json({ error: 'Failed to update habit' });
  }
});

// Delete a habit
router.delete('/:id', async (req, res) => {
  const habitId = Number(req.params.id);
  try {
    const result = await query(
      'DELETE FROM habits WHERE id = $1 AND user_id = $2 RETURNING id',
      [habitId, req.user.id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Habit not found' });
    }
    res.json({ deletedId: habitId });
  } catch (err) {
    console.error('Delete habit error:', err);
    res.status(500).json({ error: 'Failed to delete habit' });
  }
});

// Get per-habit completion history for heatmap stats
router.get('/stats', async (req, res) => {
  try {
    const habitsRes = await query(
      'SELECT id, title, category, streak FROM habits WHERE user_id = $1 ORDER BY created_at DESC',
      [req.user.id]
    );

    const logsRes = await query(
      `SELECT habit_id, TO_CHAR(completed_date, 'YYYY-MM-DD') AS date_str
       FROM habit_logs
       WHERE user_id = $1 AND completed_date >= (CURRENT_DATE - 182)`,
      [req.user.id]
    );

    const logsByHabit = {};
    for (const row of logsRes.rows) {
      if (!logsByHabit[row.habit_id]) logsByHabit[row.habit_id] = [];
      logsByHabit[row.habit_id].push(row.date_str);
    }

    const stats = habitsRes.rows.map((h) => ({
      ...h,
      dates: logsByHabit[h.id] || [],
    }));

    res.json({ stats });
  } catch (err) {
    console.error('Get habit stats error:', err);
    res.status(500).json({ error: 'Failed to load habit stats' });
  }
});

// Get today's mood
router.get('/mood', async (req, res) => {
  try {
    const result = await query(
      `SELECT mood
       FROM mood_logs
       WHERE user_id = $1 AND log_date = CURRENT_DATE`,
      [req.user.id]
    );
    res.json({ mood: result.rows[0]?.mood || null });
  } catch (err) {
    console.error('Get mood error:', err);
    res.status(500).json({ error: 'Failed to load mood' });
  }
});

// Save today's mood
router.put('/mood', async (req, res) => {
  const { mood } = req.body;
  if (!mood) {
    return res.status(400).json({ error: 'Mood is required' });
  }
  try {
    await query(
      `INSERT INTO mood_logs (user_id, log_date, mood)
       VALUES ($1, CURRENT_DATE, $2)
       ON CONFLICT (user_id, log_date)
       DO UPDATE SET mood = EXCLUDED.mood`,
      [req.user.id, String(mood)]
    );
    res.json({ mood });
  } catch (err) {
    console.error('Save mood error:', err);
    res.status(500).json({ error: 'Failed to save mood' });
  }
});

// Use a Streak Freeze to protect a habit for today
router.post('/:id/freeze', async (req, res) => {
  const habitId = Number(req.params.id);
  try {
    const userRes = await query('SELECT freezes FROM users WHERE id = $1', [
      req.user.id,
    ]);

    const freezes = userRes.rows[0]?.freezes || 0;
    if (freezes <= 0) {
      return res.status(400).json({ error: 'No Streak Freezes left' });
    }

    const habitRes = await query(
      'SELECT id, completed_today FROM habits WHERE id = $1 AND user_id = $2',
      [habitId, req.user.id]
    );

    const habit = habitRes.rows[0];
    if (!habit) {
      return res.status(404).json({ error: 'Habit not found' });
    }
    if (habit.completed_today) {
      return res.status(400).json({ error: 'Habit already completed today' });
    }

    const updatedHabit = await query(
      `UPDATE habits
       SET completed_today = TRUE, last_completed_date = CURRENT_DATE
       WHERE id = $1 AND user_id = $2
       RETURNING id, title, category, streak, completed_today, last_completed_date, created_at`,
      [habitId, req.user.id]
    );

    const updatedUser = await query(
      'UPDATE users SET freezes = freezes - 1 WHERE id = $1 RETURNING freezes',
      [req.user.id]
    );

    res.json({
      habit: updatedHabit.rows[0],
      freezes: updatedUser.rows[0].freezes,
    });
  } catch (err) {
    console.error('Freeze habit error:', err);
    res.status(500).json({ error: 'Failed to use streak freeze' });
  }
});

module.exports = router;
