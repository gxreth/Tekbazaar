const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('../config/db');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function makeToken(user) {
  return jwt.sign({ id: user.id, role: user.role }, process.env.JWT_SECRET, { expiresIn: '7d' });
}

function publicUser(u) {
  return {
    id: u.id,
    name: u.name,
    email: u.email,
    role: u.role,
    status: u.status,
    is_verified: u.is_verified ? 1 : 0
  };
}

// POST /api/auth/signup
router.post('/signup', (req, res) => {
  const name = String(req.body.name || '').trim();
  const email = String(req.body.email || '').trim().toLowerCase();
  const password = String(req.body.password || '');
  const role = req.body.role;

  const errors = {};
  if (!name) errors.name = 'Please enter your name';
  if (!email) errors.email = 'Please enter your email';
  else if (!EMAIL_RE.test(email)) errors.email = 'Please enter a valid email address';
  if (!password) errors.password = 'Please enter a password';
  else if (password.length < 8) errors.password = 'Password must be at least 8 characters';

  if (Object.keys(errors).length) {
    return res.status(400).json({ error: 'Please fix the highlighted fields', errors });
  }

  if (db.prepare('SELECT id FROM users WHERE email = ?').get(email)) {
    return res.status(409).json({
      error: 'Email already registered',
      errors: { email: 'This email is already registered. Try logging in.' }
    });
  }

  // Only buyer or seller can be chosen at signup. Admins are created with the script.
  const safeRole = role === 'seller' ? 'seller' : 'buyer';
  const status = safeRole === 'seller' ? 'pending' : 'active';

  const hash = bcrypt.hashSync(password, 10);
  const result = db
    .prepare('INSERT INTO users (name, email, password_hash, role, status) VALUES (?, ?, ?, ?, ?)')
    .run(name, email, hash, safeRole, status);

  const user = { id: Number(result.lastInsertRowid), name, email, role: safeRole, status, is_verified: 0 };
  res.status(201).json({
    token: makeToken(user),
    user: publicUser(user),
    message:
      status === 'pending'
        ? 'Account created. An admin must approve your seller account before you can post listings.'
        : 'Account created'
  });
});

// POST /api/auth/login
router.post('/login', (req, res) => {
  const email = String(req.body.email || '').trim().toLowerCase();
  const password = String(req.body.password || '');

  const errors = {};
  if (!email) errors.email = 'Please enter your email';
  if (!password) errors.password = 'Please enter your password';
  if (Object.keys(errors).length) {
    return res.status(400).json({ error: 'Email and password are required', errors });
  }

  const user = db.prepare('SELECT * FROM users WHERE email = ?').get(email);
  if (!user || !bcrypt.compareSync(password, user.password_hash)) {
    return res.status(401).json({ error: 'Invalid email or password' });
  }
  if (user.status === 'suspended') {
    return res.status(403).json({ error: 'This account is suspended. Please contact support.' });
  }

  res.json({
    token: makeToken(user),
    user: publicUser(user),
    message:
      user.status === 'pending'
        ? 'Your seller account is waiting for admin approval.'
        : undefined
  });
});

// GET /api/auth/me  (restores the session after a page refresh)
router.get('/me', requireAuth, (req, res) => {
  const user = db.prepare('SELECT * FROM users WHERE id = ?').get(req.user.id);
  res.json({ user: publicUser(user) });
});

module.exports = router;