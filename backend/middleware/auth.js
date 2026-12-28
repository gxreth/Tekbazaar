const jwt = require('jsonwebtoken');
const db = require('../config/db');

// Requires a valid login token and an account in good standing
function requireAuth(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  if (!token) return res.status(401).json({ error: 'Please log in' });

  let payload;
  try {
    payload = jwt.verify(token, process.env.JWT_SECRET);
  } catch {
    return res.status(401).json({ error: 'Invalid or expired token' });
  }

  const user = db.prepare('SELECT id, role, status FROM users WHERE id = ?').get(payload.id);
  if (!user) return res.status(401).json({ error: 'Account no longer exists' });
  if (user.status === 'suspended') {
    return res.status(403).json({ error: 'This account is suspended' });
  }

  req.user = { id: user.id, role: user.role, status: user.status };
  next();
}

// Requires one of the given roles, e.g. requireRole('admin')
function requireRole(...roles) {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({ error: 'You do not have permission' });
    }
    next();
  };
}

// Requires an approved seller (for creating listings)
function requireActiveSeller(req, res, next) {
  if (!req.user || req.user.role !== 'seller') {
    return res.status(403).json({ error: 'Only sellers can do this' });
  }
  if (req.user.status !== 'active') {
    return res.status(403).json({ error: 'Your seller account is not approved yet' });
  }
  next();
}

module.exports = { requireAuth, requireRole, requireActiveSeller };