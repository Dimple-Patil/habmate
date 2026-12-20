const express = require('express');
const { sql, getPool } = require('../db');
const authenticateToken = require('../middleware/auth');

const router = express.Router();
router.use(authenticateToken);

// Get today's meals and water intake
router.get('/', async (req, res) => {
  try {
    const pool = await getPool();
    const mealsRes = await pool
      .request()
      .input('user_id', sql.Int, req.user.id)
      .query(
        `SELECT id, slot, name, calories, protein, eaten, created_at
         FROM dbo.meals
         WHERE user_id = @user_id AND meal_date = CAST(GETDATE() AS DATE)
         ORDER BY created_at DESC`
      );

    const waterRes = await pool
      .request()
      .input('user_id', sql.Int, req.user.id)
      .query(
        `SELECT glasses
         FROM dbo.water_logs
         WHERE user_id = @user_id AND log_date = CAST(GETDATE() AS DATE)`
      );

    res.json({
      meals: mealsRes.recordset,
      waterGlasses: waterRes.recordset[0]?.glasses || 0,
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
    const pool = await getPool();
    const result = await pool
      .request()
      .input('user_id', sql.Int, req.user.id)
      .input('slot', sql.NVarChar, slot)
      .input('name', sql.NVarChar, name.trim())
      .input('calories', sql.Int, Math.max(0, Number(calories) || 0))
      .input('protein', sql.Int, Math.max(0, Number(protein) || 0))
      .query(
        `INSERT INTO dbo.meals (user_id, slot, name, calories, protein)
         OUTPUT INSERTED.id, INSERTED.slot, INSERTED.name, INSERTED.calories, INSERTED.protein, INSERTED.eaten, INSERTED.created_at
         VALUES (@user_id, @slot, @name, @calories, @protein)`
      );

    res.status(201).json({ meal: result.recordset[0] });
  } catch (err) {
    console.error('Create meal error:', err);
    res.status(500).json({ error: 'Failed to add meal' });
  }
});

// Mark meal as eaten (+5 XP)
router.patch('/:id/eaten', async (req, res) => {
  const mealId = Number(req.params.id);
  try {
    const pool = await getPool();
    const existing = await pool
      .request()
      .input('id', sql.Int, mealId)
      .input('user_id', sql.Int, req.user.id)
      .query('SELECT id, eaten FROM dbo.meals WHERE id = @id AND user_id = @user_id');

    const meal = existing.recordset[0];
    if (!meal) {
      return res.status(404).json({ error: 'Meal not found' });
    }

    const nextEaten = !meal.eaten;
    const updated = await pool
      .request()
      .input('eaten', sql.Bit, nextEaten ? 1 : 0)
      .input('id', sql.Int, mealId)
      .input('user_id', sql.Int, req.user.id)
      .query(
        `UPDATE dbo.meals
         SET eaten = @eaten
         OUTPUT INSERTED.id, INSERTED.slot, INSERTED.name, INSERTED.calories, INSERTED.protein, INSERTED.eaten, INSERTED.created_at
         WHERE id = @id AND user_id = @user_id`
      );

    const xpDelta = nextEaten ? 5 : -5;
    const xpRes = await pool
      .request()
      .input('xp_delta', sql.Int, xpDelta)
      .input('user_id', sql.Int, req.user.id)
      .query(
        `UPDATE dbo.users
         SET xp = CASE WHEN xp + @xp_delta < 0 THEN 0 ELSE xp + @xp_delta END
         OUTPUT INSERTED.xp
         WHERE id = @user_id`
      );

    res.json({ meal: updated.recordset[0], xp: xpRes.recordset[0].xp });
  } catch (err) {
    console.error('Toggle meal eaten error:', err);
    res.status(500).json({ error: 'Failed to update meal' });
  }
});

// Delete a meal
router.delete('/:id', async (req, res) => {
  const mealId = Number(req.params.id);
  try {
    const pool = await getPool();
    const result = await pool
      .request()
      .input('id', sql.Int, mealId)
      .input('user_id', sql.Int, req.user.id)
      .query('DELETE FROM dbo.meals OUTPUT DELETED.id WHERE id = @id AND user_id = @user_id');

    if (result.recordset.length === 0) {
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
    const pool = await getPool();
    const result = await pool
      .request()
      .input('user_id', sql.Int, req.user.id)
      .query(
        `MERGE dbo.water_logs AS target
         USING (SELECT @user_id AS user_id, CAST(GETDATE() AS DATE) AS log_date) AS src
         ON target.user_id = src.user_id AND target.log_date = src.log_date
         WHEN MATCHED THEN
           UPDATE SET glasses = target.glasses + 1
         WHEN NOT MATCHED THEN
           INSERT (user_id, log_date, glasses) VALUES (@user_id, CAST(GETDATE() AS DATE), 1)
         OUTPUT INSERTED.glasses;`
      );

    res.json({ waterGlasses: result.recordset[0].glasses });
  } catch (err) {
    console.error('Water log error:', err);
    res.status(500).json({ error: 'Failed to log water' });
  }
});

module.exports = router;
