const express = require('express');
const { sql, getPool } = require('../db');
const authenticateToken = require('../middleware/auth');

const router = express.Router();
router.use(authenticateToken);

// Get all habits for the logged-in user (auto-resetting completed_today if last_completed_date < today)
router.get('/', async (req, res) => {
  try {
    const pool = await getPool();
    await pool
      .request()
      .input('user_id', sql.Int, req.user.id)
      .query(
        `UPDATE dbo.habits
         SET completed_today = 0
         WHERE user_id = @user_id
           AND completed_today = 1
           AND (last_completed_date IS NULL OR last_completed_date < CAST(GETDATE() AS DATE))`
      );

    const result = await pool
      .request()
      .input('user_id', sql.Int, req.user.id)
      .query(
        `SELECT id, title, category, streak, completed_today, last_completed_date, created_at,
                CASE WHEN streak >= 7 THEN capsule_note ELSE NULL END AS capsule_note,
                CASE WHEN capsule_note IS NOT NULL AND LEN(capsule_note) > 0 THEN CAST(1 AS BIT) ELSE CAST(0 AS BIT) END AS has_capsule
         FROM dbo.habits
         WHERE user_id = @user_id
         ORDER BY created_at DESC`
      );

    res.json({ habits: result.recordset });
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
    const pool = await getPool();
    const result = await pool
      .request()
      .input('user_id', sql.Int, req.user.id)
      .input('title', sql.NVarChar, title.trim())
      .input('category', sql.NVarChar, category.trim())
      .input('capsule_note', sql.NVarChar, cleanNote)
      .query(
        `INSERT INTO dbo.habits (user_id, title, category, capsule_note)
         OUTPUT INSERTED.id, INSERTED.title, INSERTED.category, INSERTED.streak, INSERTED.completed_today, INSERTED.last_completed_date, INSERTED.created_at,
                CASE WHEN INSERTED.capsule_note IS NOT NULL THEN CAST(1 AS BIT) ELSE CAST(0 AS BIT) END AS has_capsule
         VALUES (@user_id, @title, @category, @capsule_note)`
      );

    res.status(201).json({ habit: result.recordset[0] });
  } catch (err) {
    console.error('Create habit error:', err);
    res.status(500).json({ error: 'Failed to create habit' });
  }
});

// Toggle habit completion for today
router.patch('/:id/toggle', async (req, res) => {
  const habitId = Number(req.params.id);
  try {
    const pool = await getPool();
    const existing = await pool
      .request()
      .input('id', sql.Int, habitId)
      .input('user_id', sql.Int, req.user.id)
      .query('SELECT id, streak, completed_today FROM dbo.habits WHERE id = @id AND user_id = @user_id');

    const habit = existing.recordset[0];
    if (!habit) {
      return res.status(404).json({ error: 'Habit not found' });
    }
    if (habit.completed_today) {
      return res.status(400).json({ error: 'Habit already completed today' });
    }

    const nextCompleted = true;
    const nextStreak = habit.streak + 1;

    const result = await pool
      .request()
      .input('completed_today', sql.Bit, nextCompleted ? 1 : 0)
      .input('streak', sql.Int, nextStreak)
      .input('id', sql.Int, habitId)
      .input('user_id', sql.Int, req.user.id)
      .query(
        `UPDATE dbo.habits
         SET completed_today = @completed_today,
             streak = @streak,
             last_completed_date = CASE WHEN @completed_today = 1 THEN CAST(GETDATE() AS DATE) ELSE last_completed_date END
         OUTPUT INSERTED.id, INSERTED.title, INSERTED.category, INSERTED.streak, INSERTED.completed_today, INSERTED.last_completed_date, INSERTED.created_at
         WHERE id = @id AND user_id = @user_id`
      );

    await pool
      .request()
      .input('habit_id', sql.Int, habitId)
      .input('user_id', sql.Int, req.user.id)
      .query(
        `IF NOT EXISTS (SELECT 1 FROM dbo.habit_logs WHERE habit_id = @habit_id AND completed_date = CAST(GETDATE() AS DATE))
           INSERT INTO dbo.habit_logs (habit_id, user_id, completed_date) VALUES (@habit_id, @user_id, CAST(GETDATE() AS DATE))`
      );

    const xpDelta = nextCompleted ? 10 : -10;
    const xpResult = await pool
      .request()
      .input('xp_delta', sql.Int, xpDelta)
      .input('user_id', sql.Int, req.user.id)
      .query(
        `UPDATE dbo.users
         SET xp = CASE WHEN xp + @xp_delta < 0 THEN 0 ELSE xp + @xp_delta END
         OUTPUT INSERTED.xp
         WHERE id = @user_id`
      );

    res.json({ habit: result.recordset[0], xp: xpResult.recordset[0].xp });
  } catch (err) {
    console.error('Toggle habit error:', err);
    res.status(500).json({ error: 'Failed to update habit' });
  }
});

// Delete a habit
router.delete('/:id', async (req, res) => {
  const habitId = Number(req.params.id);
  try {
    const pool = await getPool();
    const result = await pool
      .request()
      .input('id', sql.Int, habitId)
      .input('user_id', sql.Int, req.user.id)
      .query('DELETE FROM dbo.habits OUTPUT DELETED.id WHERE id = @id AND user_id = @user_id');

    if (result.recordset.length === 0) {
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
    const pool = await getPool();
    const habitsRes = await pool
      .request()
      .input('user_id', sql.Int, req.user.id)
      .query('SELECT id, title, category, streak FROM dbo.habits WHERE user_id = @user_id ORDER BY created_at DESC');

    const logsRes = await pool
      .request()
      .input('user_id', sql.Int, req.user.id)
      .query(
        `SELECT habit_id, CONVERT(VARCHAR(10), completed_date, 23) AS date_str
         FROM dbo.habit_logs
         WHERE user_id = @user_id AND completed_date >= DATEADD(DAY, -182, CAST(GETDATE() AS DATE))`
      );

    const logsByHabit = {};
    for (const row of logsRes.recordset) {
      if (!logsByHabit[row.habit_id]) logsByHabit[row.habit_id] = [];
      logsByHabit[row.habit_id].push(row.date_str);
    }

    const stats = habitsRes.recordset.map((h) => ({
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
    const pool = await getPool();
    const result = await pool
      .request()
      .input('user_id', sql.Int, req.user.id)
      .query(
        `SELECT mood
         FROM dbo.mood_logs
         WHERE user_id = @user_id AND log_date = CAST(GETDATE() AS DATE)`
      );
    res.json({ mood: result.recordset[0]?.mood || null });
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
    const pool = await getPool();
    await pool
      .request()
      .input('user_id', sql.Int, req.user.id)
      .input('mood', sql.NVarChar, String(mood))
      .query(
        `MERGE dbo.mood_logs AS target
         USING (SELECT @user_id AS user_id, CAST(GETDATE() AS DATE) AS log_date) AS src
         ON target.user_id = src.user_id AND target.log_date = src.log_date
         WHEN MATCHED THEN
           UPDATE SET mood = @mood
         WHEN NOT MATCHED THEN
           INSERT (user_id, log_date, mood) VALUES (@user_id, CAST(GETDATE() AS DATE), @mood);`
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
    const pool = await getPool();
    const userRes = await pool
      .request()
      .input('id', sql.Int, req.user.id)
      .query('SELECT freezes FROM dbo.users WHERE id = @id');

    const freezes = userRes.recordset[0]?.freezes || 0;
    if (freezes <= 0) {
      return res.status(400).json({ error: 'No Streak Freezes left' });
    }

    const habitRes = await pool
      .request()
      .input('id', sql.Int, habitId)
      .input('user_id', sql.Int, req.user.id)
      .query('SELECT id, completed_today FROM dbo.habits WHERE id = @id AND user_id = @user_id');

    const habit = habitRes.recordset[0];
    if (!habit) {
      return res.status(404).json({ error: 'Habit not found' });
    }
    if (habit.completed_today) {
      return res.status(400).json({ error: 'Habit already completed today' });
    }

    const updatedHabit = await pool
      .request()
      .input('id', sql.Int, habitId)
      .input('user_id', sql.Int, req.user.id)
      .query(
        `UPDATE dbo.habits
         SET completed_today = 1, last_completed_date = CAST(GETDATE() AS DATE)
         OUTPUT INSERTED.id, INSERTED.title, INSERTED.category, INSERTED.streak, INSERTED.completed_today, INSERTED.last_completed_date, INSERTED.created_at
         WHERE id = @id AND user_id = @user_id`
      );

    const updatedUser = await pool
      .request()
      .input('id', sql.Int, req.user.id)
      .query('UPDATE dbo.users SET freezes = freezes - 1 OUTPUT INSERTED.freezes WHERE id = @id');

    res.json({
      habit: updatedHabit.recordset[0],
      freezes: updatedUser.recordset[0].freezes,
    });
  } catch (err) {
    console.error('Freeze habit error:', err);
    res.status(500).json({ error: 'Failed to use streak freeze' });
  }
});

module.exports = router;
