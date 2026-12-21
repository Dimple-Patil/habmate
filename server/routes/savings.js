const express = require('express');
const { query } = require('../db');
const authenticateToken = require('../middleware/auth');

const router = express.Router();
router.use(authenticateToken);

// Get this month's savings logs & total
router.get('/', async (req, res) => {
  try {
    const result = await query(
      `SELECT id, title, amount::DOUBLE PRECISION AS amount, log_date, created_at
       FROM savings_logs
       WHERE user_id = $1
         AND DATE_TRUNC('month', log_date) = DATE_TRUNC('month', CURRENT_DATE)
       ORDER BY created_at DESC`,
      [req.user.id]
    );

    const monthlyTotal = result.rows.reduce((sum, r) => sum + (r.amount || 0), 0);
    res.json({ logs: result.rows, monthlyTotal });
  } catch (err) {
    console.error('Get savings error:', err);
    res.status(500).json({ error: 'Failed to load savings' });
  }
});

// Log a no-spend win (+10 XP)
router.post('/', async (req, res) => {
  const { title, amount = 0 } = req.body;
  if (!title || !title.trim()) {
    return res.status(400).json({ error: 'Title is required' });
  }

  try {
    const insertRes = await query(
      `INSERT INTO savings_logs (user_id, title, amount)
       VALUES ($1, $2, $3)
       RETURNING id, title, amount::DOUBLE PRECISION AS amount, log_date, created_at`,
      [req.user.id, title.trim(), Math.max(0, Number(amount) || 0)]
    );

    const xpRes = await query(
      'UPDATE users SET xp = xp + 10 WHERE id = $1 RETURNING xp',
      [req.user.id]
    );

    res.status(201).json({ log: insertRes.rows[0], xp: xpRes.rows[0].xp });
  } catch (err) {
    console.error('Create savings log error:', err);
    res.status(500).json({ error: 'Failed to log savings' });
  }
});

// Delete a savings log
router.delete('/:id', async (req, res) => {
  const logId = Number(req.params.id);
  try {
    const result = await query(
      'DELETE FROM savings_logs WHERE id = $1 AND user_id = $2 RETURNING id',
      [logId, req.user.id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Log not found' });
    }
    res.json({ deletedId: logId });
  } catch (err) {
    console.error('Delete savings log error:', err);
    res.status(500).json({ error: 'Failed to delete log' });
  }
});

module.exports = router;
