const express = require('express');
const db = require('../config/db');

const router = express.Router();

// GET /api/health
router.get('/', (req, res) => {
  try {
    db.prepare('SELECT 1').get();
    res.json({ status: 'ok', database: 'connected' });
  } catch {
    res.status(503).json({ error: 'Database connection failed' });
  }
});

module.exports = router;
