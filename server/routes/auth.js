const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { query } = require('../db');
const authenticateToken = require('../middleware/auth');

const router = express.Router();

function signToken(user) {
  return jwt.sign(
    { id: user.id, username: user.username, email: user.email },
    process.env.JWT_SECRET || 'dev_secret_change_me',
    { expiresIn: '7d' }
  );
}

router.post('/register', async (req, res) => {
  const { username, email, password } = req.body;
  if (!username || !email || !password) {
    return res.status(400).json({ error: 'Username, email, and password are required' });
  }
  if (password.length < 6) {
    return res.status(400).json({ error: 'Password must be at least 6 characters' });
  }

  try {
    const normalizedEmail = email.toLowerCase();
    const cleanUsername = username.trim();
    const existing = await query(
      'SELECT id FROM users WHERE email = $1 OR username = $2',
      [normalizedEmail, cleanUsername]
    );

    if (existing.rows.length > 0) {
      return res.status(409).json({ error: 'Username or email already in use' });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const result = await query(
      `INSERT INTO users (username, email, password_hash)
       VALUES ($1, $2, $3)
       RETURNING id, username, email, bio, xp, freezes, created_at`,
      [cleanUsername, normalizedEmail, passwordHash]
    );

    const user = result.rows[0];
    const token = signToken(user);
    res.status(201).json({ user, token });
  } catch (err) {
    console.error('Register error:', err);
    res.status(500).json({ error: 'Server error during registration' });
  }
});

router.post('/login', async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password are required' });
  }

  try {
    const result = await query(
      'SELECT id, username, email, password_hash, bio, xp, freezes, created_at FROM users WHERE email = $1',
      [email.toLowerCase()]
    );

    const user = result.rows[0];
    if (!user) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    const valid = await bcrypt.compare(password, user.password_hash);
    if (!valid) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    const { password_hash, ...safeUser } = user;
    const token = signToken(safeUser);
    res.json({ user: safeUser, token });
  } catch (err) {
    console.error('Login error:', err);
    res.status(500).json({ error: 'Server error during login' });
  }
});

router.get('/me', authenticateToken, async (req, res) => {
  try {
    const result = await query(
      'SELECT id, username, email, bio, xp, freezes, created_at FROM users WHERE id = $1',
      [req.user.id]
    );

    if (!result.rows[0]) {
      return res.status(404).json({ error: 'User not found' });
    }
    res.json({ user: result.rows[0] });
  } catch (err) {
    console.error('Me error:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

router.put('/profile', authenticateToken, async (req, res) => {
  const { username, bio = '' } = req.body;
  if (!username || !username.trim()) {
    return res.status(400).json({ error: 'Username is required' });
  }

  try {
    const cleanUsername = username.trim();
    const conflict = await query(
      'SELECT id FROM users WHERE username = $1 AND id <> $2',
      [cleanUsername, req.user.id]
    );

    if (conflict.rows.length > 0) {
      return res.status(409).json({ error: 'Username is already taken' });
    }

    const result = await query(
      `UPDATE users
       SET username = $1, bio = $2
       WHERE id = $3
       RETURNING id, username, email, bio, xp, freezes, created_at`,
      [cleanUsername, bio.trim(), req.user.id]
    );

    res.json({ user: result.rows[0] });
  } catch (err) {
    console.error('Update profile error:', err);
    res.status(500).json({ error: 'Failed to update profile' });
  }
});

// POST /api/auth/google
router.post('/google', async (req, res) => {
  try {
    const { credential } = req.body;
    if (!credential) {
      return res.status(400).json({ error: 'Google credential is required' });
    }

    const googleRes = await fetch(
      `https://oauth2.googleapis.com/tokeninfo?id_token=${encodeURIComponent(credential)}`
    );
    if (!googleRes.ok) {
      return res.status(401).json({ error: 'Invalid Google token' });
    }

    const tokenInfo = await googleRes.json();
    const expectedClientId = process.env.GOOGLE_CLIENT_ID;
    if (expectedClientId && tokenInfo.aud !== expectedClientId) {
      return res.status(401).json({ error: 'Google token audience mismatch' });
    }

    if (tokenInfo.email_verified !== 'true' || !tokenInfo.email) {
      return res.status(401).json({ error: 'Google email is not verified' });
    }

    const normalizedEmail = tokenInfo.email.trim().toLowerCase();

    const existing = await query(
      'SELECT id, username, email, bio, xp, freezes, created_at FROM users WHERE email = $1',
      [normalizedEmail]
    );

    let user = existing.rows[0];

    if (!user) {
      const crypto = require('crypto');
      const baseName =
        (tokenInfo.name || normalizedEmail.split('@')[0])
          .replace(/[^a-zA-Z0-9_ ]/g, '')
          .trim()
          .slice(0, 30) || 'habmate_user';

      let candidateUsername = baseName;
      const nameCheck = await query('SELECT id FROM users WHERE username = $1', [
        candidateUsername,
      ]);

      if (nameCheck.rows.length > 0) {
        candidateUsername = `${baseName}_${crypto.randomInt(100, 9999)}`;
      }

      const randomPasswordHash = await bcrypt.hash(
        crypto.randomBytes(32).toString('hex'),
        10
      );

      const inserted = await query(
        `INSERT INTO users (username, email, password_hash, bio)
         VALUES ($1, $2, $3, $4)
         RETURNING id, username, email, bio, xp, freezes, created_at`,
        [candidateUsername, normalizedEmail, randomPasswordHash, 'Growing with HabMate']
      );

      user = inserted.rows[0];
    }

    const token = jwt.sign(
      { id: user.id, username: user.username, email: user.email },
      process.env.JWT_SECRET || 'dev_secret_change_me',
      { expiresIn: '7d' }
    );

    res.json({ token, user });
  } catch (err) {
    console.error('Google OAuth error:', err);
    res.status(500).json({ error: 'Server error during Google sign-in' });
  }
});

module.exports = router;
