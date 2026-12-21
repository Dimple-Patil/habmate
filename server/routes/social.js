const express = require('express');
const { query } = require('../db');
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
    const result = await query(
      `SELECT u.id, u.username, u.bio,
              EXISTS (
                SELECT 1 FROM follows f
                WHERE f.follower_id = $1 AND f.following_id = u.id
              ) AS is_following
       FROM users u
       WHERE u.id <> $1 AND u.username ILIKE $2
       ORDER BY u.username ASC
       LIMIT 20`,
      [req.user.id, `%${q}%`]
    );
    res.json({ users: result.rows });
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
    const existing = await query(
      'SELECT 1 AS found FROM follows WHERE follower_id = $1 AND following_id = $2',
      [req.user.id, targetId]
    );

    if (existing.rows.length > 0) {
      await query(
        'DELETE FROM follows WHERE follower_id = $1 AND following_id = $2',
        [req.user.id, targetId]
      );
      return res.json({ following: false, userId: targetId });
    } else {
      await query(
        'INSERT INTO follows (follower_id, following_id) VALUES ($1, $2)',
        [req.user.id, targetId]
      );

      const targetRes = await query('SELECT username FROM users WHERE id = $1', [
        targetId,
      ]);
      const targetUsername = targetRes.rows[0]?.username || 'user';

      await query(
        'INSERT INTO notifications (user_id, message) VALUES ($1, $2)',
        [targetId, `@${req.user.username} started following you!`]
      );

      await query(
        'INSERT INTO notifications (user_id, message) VALUES ($1, $2)',
        [req.user.id, `You started following @${targetUsername}!`]
      );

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
    const result = await query(
      `SELECT u.id, u.username, u.bio
       FROM follows f
       JOIN users u ON u.id = f.following_id
       WHERE f.follower_id = $1
       ORDER BY u.username ASC`,
      [req.user.id]
    );
    res.json({ following: result.rows });
  } catch (err) {
    console.error('Get following error:', err);
    res.status(500).json({ error: 'Failed to load following list' });
  }
});

// Community feed: followed users + their habit stats
router.get('/feed', async (req, res) => {
  try {
    const result = await query(
      `SELECT u.id, u.username,
              COUNT(h.id)::INT AS total_habits,
              SUM(CASE WHEN h.completed_today = TRUE AND h.last_completed_date = CURRENT_DATE THEN 1 ELSE 0 END)::INT AS completed_today,
              COALESCE(MAX(h.streak), 0)::INT AS top_streak
       FROM follows f
       JOIN users u ON u.id = f.following_id
       LEFT JOIN habits h ON h.user_id = u.id
       WHERE f.follower_id = $1
       GROUP BY u.id, u.username
       ORDER BY completed_today DESC, u.username ASC`,
      [req.user.id]
    );
    res.json({ feed: result.rows });
  } catch (err) {
    console.error('Get feed error:', err);
    res.status(500).json({ error: 'Failed to load community feed' });
  }
});

// Get notifications for the current user
router.get('/notifications', async (req, res) => {
  try {
    const result = await query(
      `SELECT id, message, is_read, created_at
       FROM notifications
       WHERE user_id = $1
       ORDER BY created_at DESC
       LIMIT 20`,
      [req.user.id]
    );
    const unreadCount = result.rows.filter((n) => !n.is_read).length;
    res.json({ notifications: result.rows, unreadCount });
  } catch (err) {
    console.error('Get notifications error:', err);
    res.status(500).json({ error: 'Failed to load notifications' });
  }
});

// Mark all notifications as read
router.patch('/notifications/read', async (req, res) => {
  try {
    await query(
      'UPDATE notifications SET is_read = TRUE WHERE user_id = $1 AND is_read = FALSE',
      [req.user.id]
    );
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
    const userRes = await query(
      'SELECT id, username, bio, xp, created_at FROM users WHERE id = $1',
      [targetId]
    );

    const user = userRes.rows[0];
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    const habitsRes = await query(
      `SELECT id, title, category, streak, completed_today
       FROM habits
       WHERE user_id = $1
       ORDER BY streak DESC, created_at DESC`,
      [targetId]
    );

    res.json({ user, habits: habitsRes.rows });
  } catch (err) {
    console.error('Get profile error:', err);
    res.status(500).json({ error: 'Failed to load user profile' });
  }
});

// Top players leaderboard by XP
router.get('/leaderboard', async (_req, res) => {
  try {
    const result = await query(
      'SELECT id, username, xp FROM users ORDER BY xp DESC, username ASC LIMIT 10'
    );
    res.json({ leaderboard: result.rows });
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
    await query(
      'INSERT INTO notifications (user_id, message) VALUES ($1, $2)',
      [targetId, `@${req.user.username} sent you a nudge! 👋 Keep your streak going!`]
    );
    res.json({ nudged: true });
  } catch (err) {
    console.error('Nudge error:', err);
    res.status(500).json({ error: 'Failed to send nudge' });
  }
});

module.exports = router;
