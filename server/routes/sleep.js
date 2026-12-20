const express = require('express');
const { sql, getPool } = require('../db');
const authenticateToken = require('../middleware/auth');

const router = express.Router();
router.use(authenticateToken);

// Get user's sleep settings
router.get('/', async (req, res) => {
  try {
    const pool = await getPool();
    const result = await pool
      .request()
      .input('user_id', sql.Int, req.user.id)
      .query('SELECT wake_time, sleep_hours FROM dbo.sleep_settings WHERE user_id = @user_id');

    const row = result.recordset[0] || { wake_time: '06:30', sleep_hours: 8 };
    res.json(row);
  } catch (err) {
    console.error('Get sleep settings error:', err);
    res.status(500).json({ error: 'Failed to load sleep settings' });
  }
});

// Save user's sleep settings
router.put('/', async (req, res) => {
  const { wake_time = '06:30', sleep_hours = 8 } = req.body;
  try {
    const pool = await getPool();
    await pool
      .request()
      .input('user_id', sql.Int, req.user.id)
      .input('wake_time', sql.NVarChar, String(wake_time))
      .input('sleep_hours', sql.Int, Number(sleep_hours) || 8)
      .query(
        `MERGE dbo.sleep_settings AS target
         USING (SELECT @user_id AS user_id) AS src
         ON target.user_id = src.user_id
         WHEN MATCHED THEN
           UPDATE SET wake_time = @wake_time, sleep_hours = @sleep_hours, updated_at = SYSUTCDATETIME()
         WHEN NOT MATCHED THEN
           INSERT (user_id, wake_time, sleep_hours) VALUES (@user_id, @wake_time, @sleep_hours);`
      );

    res.json({ wake_time, sleep_hours: Number(sleep_hours) || 8 });
  } catch (err) {
    console.error('Save sleep settings error:', err);
    res.status(500).json({ error: 'Failed to save sleep settings' });
  }
});

module.exports = router;
