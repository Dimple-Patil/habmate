const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { sql, getPool } = require('../db');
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
    const pool = await getPool();
    const existing = await pool
      .request()
      .input('email', sql.NVarChar, email.toLowerCase())
      .input('username', sql.NVarChar, username.trim())
      .query('SELECT id FROM dbo.users WHERE email = @email OR username = @username');

    if (existing.recordset.length > 0) {
      return res.status(409).json({ error: 'Username or email already in use' });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const result = await pool
      .request()
      .input('username', sql.NVarChar, username.trim())
      .input('email', sql.NVarChar, email.toLowerCase())
      .input('password_hash', sql.NVarChar, passwordHash)
      .query(
        `INSERT INTO dbo.users (username, email, password_hash)
         OUTPUT INSERTED.id, INSERTED.username, INSERTED.email, INSERTED.bio, INSERTED.xp, INSERTED.freezes, INSERTED.created_at
         VALUES (@username, @email, @password_hash)`
      );

    const user = result.recordset[0];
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
    const pool = await getPool();
    const result = await pool
      .request()
      .input('email', sql.NVarChar, email.toLowerCase())
      .query('SELECT id, username, email, password_hash, bio, xp, freezes, created_at FROM dbo.users WHERE email = @email');

    const user = result.recordset[0];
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
    const pool = await getPool();
    const result = await pool
      .request()
      .input('id', sql.Int, req.user.id)
      .query('SELECT id, username, email, bio, xp, freezes, created_at FROM dbo.users WHERE id = @id');

    if (!result.recordset[0]) {
      return res.status(404).json({ error: 'User not found' });
    }
    res.json({ user: result.recordset[0] });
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
    const pool = await getPool();
    const conflict = await pool
      .request()
      .input('username', sql.NVarChar, username.trim())
      .input('id', sql.Int, req.user.id)
      .query('SELECT id FROM dbo.users WHERE username = @username AND id <> @id');

    if (conflict.recordset.length > 0) {
      return res.status(409).json({ error: 'Username is already taken' });
    }

    const result = await pool
      .request()
      .input('username', sql.NVarChar, username.trim())
      .input('bio', sql.NVarChar, bio.trim())
      .input('id', sql.Int, req.user.id)
      .query(
        `UPDATE dbo.users
         SET username = @username, bio = @bio
         OUTPUT INSERTED.id, INSERTED.username, INSERTED.email, INSERTED.bio, INSERTED.xp, INSERTED.created_at
         WHERE id = @id`
      );

    res.json({ user: result.recordset[0] });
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
    const pool = await getPool();

    const existing = await pool
      .request()
      .input('email', sql.NVarChar, normalizedEmail)
      .query(
        'SELECT id, username, email, bio, xp, freezes, created_at FROM dbo.users WHERE email = @email'
      );

    let user = existing.recordset[0];

    if (!user) {
      const crypto = require('crypto');
      const baseName = (tokenInfo.name || normalizedEmail.split('@')[0])
        .replace(/[^a-zA-Z0-9_ ]/g, '')
        .trim()
        .slice(0, 30) || 'habmate_user';

      let candidateUsername = baseName;
      const nameCheck = await pool
        .request()
        .input('username', sql.NVarChar, candidateUsername)
        .query('SELECT id FROM dbo.users WHERE username = @username');

      if (nameCheck.recordset.length > 0) {
        candidateUsername = `${baseName}_${crypto.randomInt(100, 9999)}`;
      }

      const randomPasswordHash = await bcrypt.hash(
        crypto.randomBytes(32).toString('hex'),
        10
      );

      const inserted = await pool
        .request()
        .input('username', sql.NVarChar, candidateUsername)
        .input('email', sql.NVarChar, normalizedEmail)
        .input('password_hash', sql.NVarChar, randomPasswordHash)
        .input('bio', sql.NVarChar, 'Growing with HabMate')
        .query(
          `INSERT INTO dbo.users (username, email, password_hash, bio)
           OUTPUT INSERTED.id, INSERTED.username, INSERTED.email, INSERTED.bio, INSERTED.xp, INSERTED.freezes, INSERTED.created_at
           VALUES (@username, @email, @password_hash, @bio)`
        );

      user = inserted.recordset[0];
    }

    const token = jwt.sign(
      { id: user.id, username: user.username, email: user.email },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.json({ token, user });
  } catch (err) {
    console.error('Google OAuth error:', err);
    res.status(500).json({ error: 'Server error during Google sign-in' });
  }
});

module.exports = router;
