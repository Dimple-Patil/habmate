const express = require('express');
const { sql, getPool } = require('../db');
const authenticateToken = require('../middleware/auth');

const router = express.Router();
router.use(authenticateToken);

// Get this month's savings logs & total
router.get('/', async (req, res) => {
  try {
    const pool = await getPool();
    const result = await pool
      .request()
      .input('user_id', sql.Int, req.user.id)
      .query(
        `SELECT id, title, CAST(amount AS FLOAT) AS amount, log_date, created_at
         FROM dbo.savings_logs
         WHERE user_id = @user_id
           AND YEAR(log_date) = YEAR(GETDATE())
           AND MONTH(log_date) = MONTH(GETDATE())
         ORDER BY created_at DESC`
      );

    const monthlyTotal = result.recordset.reduce((sum, r) => sum + (r.amount || 0), 0);
    res.json({ logs: result.recordset, monthlyTotal });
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
    const pool = await getPool();
    const insertRes = await pool
      .request()
      .input('user_id', sql.Int, req.user.id)
      .input('title', sql.NVarChar, title.trim())
      .input('amount', sql.Decimal(10, 2), Math.max(0, Number(amount) || 0))
      .query(
        `INSERT INTO dbo.savings_logs (user_id, title, amount)
         OUTPUT INSERTED.id, INSERTED.title, CAST(INSERTED.amount AS FLOAT) AS amount, INSERTED.log_date, INSERTED.created_at
         VALUES (@user_id, @title, @amount)`
      );

    const xpRes = await pool
      .request()
      .input('user_id', sql.Int, req.user.id)
      .query('UPDATE dbo.users SET xp = xp + 10 OUTPUT INSERTED.xp WHERE id = @user_id');

    res.status(201).json({ log: insertRes.recordset[0], xp: xpRes.recordset[0].xp });
  } catch (err) {
    console.error('Create savings log error:', err);
    res.status(500).json({ error: 'Failed to log savings' });
  }
});

// Delete a savings log
router.delete('/:id', async (req, res) => {
  const logId = Number(req.params.id);
  try {
    const pool = await getPool();
    const result = await pool
      .request()
      .input('id', sql.Int, logId)
      .input('user_id', sql.Int, req.user.id)
      .query('DELETE FROM dbo.savings_logs OUTPUT DELETED.id WHERE id = @id AND user_id = @user_id');

    if (result.recordset.length === 0) {
      return res.status(404).json({ error: 'Log not found' });
    }
    res.json({ deletedId: logId });
  } catch (err) {
    console.error('Delete savings log error:', err);
    res.status(500).json({ error: 'Failed to delete log' });
  }
});

module.exports = router;
