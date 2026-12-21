const express = require('express');
const { query } = require('../db');
const authenticateToken = require('../middleware/auth');

const router = express.Router();
router.use(authenticateToken);

// Get today's meals and water intake
router.get('/', async (req, res) => {
  try {
    const mealsRes = await query(
      `SELECT id, slot, name, calories, protein, eaten, created_at
       FROM meals
       WHERE user_id = $1 AND meal_date = CURRENT_DATE
       ORDER BY created_at DESC`,
      [req.user.id]
    );

    const waterRes = await query(
      `SELECT glasses
       FROM water_logs
       WHERE user_id = $1 AND log_date = CURRENT_DATE`,
      [req.user.id]
    );

    res.json({
      meals: mealsRes.rows,
      waterGlasses: waterRes.rows[0]?.glasses || 0,
    });
  } catch (err) {
    console.error('Get meals error:', err);
    res.status(500).json({ error: 'Failed to load meals' });
  }
});

// Add a meal
router.post('/', async (req, res) => {
  const { slot = 'Breakfast', name, calories = 0, protein = 0 } = req.body;
  if (!name || !name.trim()) {
    return res.status(400).json({ error: 'Meal name is required' });
  }

  try {
    const result = await query(
      `INSERT INTO meals (user_id, slot, name, calories, protein)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING id, slot, name, calories, protein, eaten, created_at`,
      [
        req.user.id,
        slot,
        name.trim(),
        Math.max(0, Number(calories) || 0),
        Math.max(0, Number(protein) || 0),
      ]
    );

    res.status(201).json({ meal: result.rows[0] });
  } catch (err) {
    console.error('Create meal error:', err);
    res.status(500).json({ error: 'Failed to add meal' });
  }
});

// Mark meal as eaten (+5 XP)
router.patch('/:id/eaten', async (req, res) => {
  const mealId = Number(req.params.id);
  try {
    const existing = await query(
      'SELECT id, eaten FROM meals WHERE id = $1 AND user_id = $2',
      [mealId, req.user.id]
    );

    const meal = existing.rows[0];
    if (!meal) {
      return res.status(404).json({ error: 'Meal not found' });
    }

    const nextEaten = !meal.eaten;
    const updated = await query(
      `UPDATE meals
       SET eaten = $1
       WHERE id = $2 AND user_id = $3
       RETURNING id, slot, name, calories, protein, eaten, created_at`,
      [nextEaten, mealId, req.user.id]
    );

    const xpDelta = nextEaten ? 5 : -5;
    const xpRes = await query(
      `UPDATE users
       SET xp = GREATEST(0, xp + $1)
       WHERE id = $2
       RETURNING xp`,
      [xpDelta, req.user.id]
    );

    res.json({ meal: updated.rows[0], xp: xpRes.rows[0].xp });
  } catch (err) {
    console.error('Toggle meal eaten error:', err);
    res.status(500).json({ error: 'Failed to update meal' });
  }
});

// Delete a meal
router.delete('/:id', async (req, res) => {
  const mealId = Number(req.params.id);
  try {
    const result = await query(
      'DELETE FROM meals WHERE id = $1 AND user_id = $2 RETURNING id',
      [mealId, req.user.id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Meal not found' });
    }
    res.json({ deletedId: mealId });
  } catch (err) {
    console.error('Delete meal error:', err);
    res.status(500).json({ error: 'Failed to delete meal' });
  }
});

// Add +1 glass (250ml) of water
router.post('/water', async (req, res) => {
  try {
    const result = await query(
      `INSERT INTO water_logs (user_id, log_date, glasses)
       VALUES ($1, CURRENT_DATE, 1)
       ON CONFLICT (user_id, log_date)
       DO UPDATE SET glasses = water_logs.glasses + 1
       RETURNING glasses`,
      [req.user.id]
    );

    res.json({ waterGlasses: result.rows[0].glasses });
  } catch (err) {
    console.error('Water log error:', err);
    res.status(500).json({ error: 'Failed to log water' });
  }
});

module.exports = router;
