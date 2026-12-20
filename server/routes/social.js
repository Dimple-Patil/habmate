const express = require('express');
const { sql, getPool } = require('../db');
const authenticateToken = require('../middleware/auth');

const router = express.Router();
router.use(authenticateToken);

// Search users by username
router.get('/search', async (req, res) => {
  const q = (req.query.q || '').trim();
  if (!q) {
    return res.json({ users: [] });
  }

  try {
    const pool = await getPool();
    const result = await pool
      .request()
      .input('current_user_id', sql.Int, req.user.id)
      .input('q', sql.NVarChar, `%${q}%`)
      .query(
        `SELECT TOP 20 u.id, u.username, u.bio,
                CASE WHEN EXISTS (
                  SELECT 1 FROM dbo.follows f
                  WHERE f.follower_id = @current_user_id AND f.following_id = u.id
                ) THEN CAST(1 AS BIT) ELSE CAST(0 AS BIT) END AS is_following
         FROM dbo.users u
         WHERE u.id <> @current_user_id AND u.username LIKE @q
         ORDER BY u.username ASC`
      );
    res.json({ users: result.recordset });
  } catch (err) {
    console.error('Search users error:', err);
    res.status(500).json({ error: 'Failed to search users' });
  }
});

// Toggle follow/unfollow
router.post('/follow/:userId', async (req, res) => {
  const targetId = Number(req.params.userId);
  if (targetId === req.user.id) {
    return res.status(400).json({ error: 'Cannot follow yourself' });
  }

  try {
    const pool = await getPool();
    const existing = await pool
      .request()
      .input('follower_id', sql.Int, req.user.id)
      .input('following_id', sql.Int, targetId)
      .query('SELECT 1 AS found FROM dbo.follows WHERE follower_id = @follower_id AND following_id = @following_id');

    if (existing.recordset.length > 0) {
      await pool
        .request()
        .input('follower_id', sql.Int, req.user.id)
        .input('following_id', sql.Int, targetId)
        .query('DELETE FROM dbo.follows WHERE follower_id = @follower_id AND following_id = @following_id');
      return res.json({ following: false, userId: targetId });
    } else {
      await pool
        .request()
        .input('follower_id', sql.Int, req.user.id)
        .input('following_id', sql.Int, targetId)
        .query('INSERT INTO dbo.follows (follower_id, following_id) VALUES (@follower_id, @following_id)');

      const targetRes = await pool
        .request()
        .input('id', sql.Int, targetId)
        .query('SELECT username FROM dbo.users WHERE id = @id');
      const targetUsername = targetRes.recordset[0]?.username || 'user';

      await pool
        .request()
        .input('user_id', sql.Int, targetId)
        .input('message', sql.NVarChar, `@${req.user.username} started following you!`)
        .query('INSERT INTO dbo.notifications (user_id, message) VALUES (@user_id, @message)');

      await pool
        .request()
        .input('user_id', sql.Int, req.user.id)
        .input('message', sql.NVarChar, `You started following @${targetUsername}!`)
        .query('INSERT INTO dbo.notifications (user_id, message) VALUES (@user_id, @message)');

      return res.json({ following: true, userId: targetId });
    }
  } catch (err) {
    console.error('Toggle follow error:', err);
    res.status(500).json({ error: 'Failed to update follow status' });
  }
});

// Get list of users the current user follows
router.get('/following', async (req, res) => {
  try {
    const pool = await getPool();
    const result = await pool
      .request()
      .input('follower_id', sql.Int, req.user.id)
      .query(
        `SELECT u.id, u.username, u.bio
         FROM dbo.follows f
         JOIN dbo.users u ON u.id = f.following_id
         WHERE f.follower_id = @follower_id
         ORDER BY u.username ASC`
      );
    res.json({ following: result.recordset });
  } catch (err) {
    console.error('Get following error:', err);
    res.status(500).json({ error: 'Failed to load following list' });
  }
});

// Community feed: followed users + their habit stats
router.get('/feed', async (req, res) => {
  try {
    const pool = await getPool();
    const result = await pool
      .request()
      .input('follower_id', sql.Int, req.user.id)
      .query(
        `SELECT u.id, u.username,
                COUNT(h.id) AS total_habits,
                SUM(CASE WHEN h.completed_today = 1 AND h.last_completed_date = CAST(GETDATE() AS DATE) THEN 1 ELSE 0 END) AS completed_today,
                ISNULL(MAX(h.streak), 0) AS top_streak
         FROM dbo.follows f
         JOIN dbo.users u ON u.id = f.following_id
         LEFT JOIN dbo.habits h ON h.user_id = u.id
         WHERE f.follower_id = @follower_id
         GROUP BY u.id, u.username
         ORDER BY completed_today DESC, u.username ASC`
      );
    res.json({ feed: result.recordset });
  } catch (err) {
    console.error('Get feed error:', err);
    res.status(500).json({ error: 'Failed to load community feed' });
  }
});

// Get notifications for the current user
router.get('/notifications', async (req, res) => {
  try {
    const pool = await getPool();
    const result = await pool
      .request()
      .input('user_id', sql.Int, req.user.id)
      .query(
        `SELECT TOP 20 id, message, is_read, created_at
         FROM dbo.notifications
         WHERE user_id = @user_id
         ORDER BY created_at DESC`
      );
    const unreadCount = result.recordset.filter((n) => !n.is_read).length;
    res.json({ notifications: result.recordset, unreadCount });
  } catch (err) {
    console.error('Get notifications error:', err);
    res.status(500).json({ error: 'Failed to load notifications' });
  }
});

// Mark all notifications as read
router.patch('/notifications/read', async (req, res) => {
  try {
    const pool = await getPool();
    await pool
      .request()
      .input('user_id', sql.Int, req.user.id)
      .query('UPDATE dbo.notifications SET is_read = 1 WHERE user_id = @user_id AND is_read = 0');
    res.json({ success: true });
  } catch (err) {
    console.error('Mark notifications read error:', err);
    res.status(500).json({ error: 'Failed to mark notifications as read' });
  }
});

// Get a user's public profile and habits
router.get('/profile/:userId', async (req, res) => {
  const targetId = Number(req.params.userId);
  try {
    const pool = await getPool();
    const userRes = await pool
      .request()
      .input('id', sql.Int, targetId)
      .query('SELECT id, username, bio, xp, created_at FROM dbo.users WHERE id = @id');

    const user = userRes.recordset[0];
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    const habitsRes = await pool
      .request()
      .input('user_id', sql.Int, targetId)
      .query(
        `SELECT id, title, category, streak, completed_today
         FROM dbo.habits
         WHERE user_id = @user_id
         ORDER BY streak DESC, created_at DESC`
      );

    res.json({ user, habits: habitsRes.recordset });
  } catch (err) {
    console.error('Get profile error:', err);
    res.status(500).json({ error: 'Failed to load user profile' });
  }
});

// Top players leaderboard by XP
router.get('/leaderboard', async (_req, res) => {
  try {
    const pool = await getPool();
    const result = await pool
      .request()
      .query('SELECT TOP 10 id, username, xp FROM dbo.users ORDER BY xp DESC, username ASC');
    res.json({ leaderboard: result.recordset });
  } catch (err) {
    console.error('Leaderboard error:', err);
    res.status(500).json({ error: 'Failed to load leaderboard' });
  }
});

// Send a nudge notification to a user
router.post('/nudge/:userId', async (req, res) => {
  const targetId = Number(req.params.userId);
  if (targetId === req.user.id) {
    return res.status(400).json({ error: 'Cannot nudge yourself' });
  }
  try {
    const pool = await getPool();
    await pool
      .request()
      .input('user_id', sql.Int, targetId)
      .input('message', sql.NVarChar, `@${req.user.username} sent you a nudge! 👋 Keep your streak going!`)
      .query('INSERT INTO dbo.notifications (user_id, message) VALUES (@user_id, @message)');
    res.json({ nudged: true });
  } catch (err) {
    console.error('Nudge error:', err);
    res.status(500).json({ error: 'Failed to send nudge' });
  }
});

module.exports = router;
