const express = require('express');
const { query } = require('../db');
const authenticateToken = require('../middleware/auth');

const router = express.Router();
router.use(authenticateToken);

// Get user's sleep settings
router.get('/', async (req, res) => {
  try {
    const result = await query(
      'SELECT wake_time, sleep_hours FROM sleep_settings WHERE user_id = $1',
      [req.user.id]
    );

    const row = result.rows[0] || { wake_time: '06:30', sleep_hours: 8 };
    res.json(row);
  } catch (err) {
    console.error('Get sleep settings error:', err);
    res.status(500).json({ error: 'Failed to load sleep settings' });
  }
});

// Save user's sleep settings
router.put('/', async (req, res) => {
  const { wake_time = '06:30', sleep_hours = 8 } = req.body;
  const hours = Number(sleep_hours) || 8;
  try {
    await query(
      `INSERT INTO sleep_settings (user_id, wake_time, sleep_hours, updated_at)
       VALUES ($1, $2, $3, NOW())
       ON CONFLICT (user_id)
       DO UPDATE SET wake_time = EXCLUDED.wake_time,
                     sleep_hours = EXCLUDED.sleep_hours,
                     updated_at = NOW()`,
      [req.user.id, String(wake_time), hours]
    );

    res.json({ wake_time, sleep_hours: hours });
  } catch (err) {
    console.error('Save sleep settings error:', err);
    res.status(500).json({ error: 'Failed to save sleep settings' });
  }
});

module.exports = router;
