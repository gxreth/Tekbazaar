const express = require('express');
const db = require('../config/db');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();

// POST /api/reviews  (logged-in user rates a seller)
router.post('/', requireAuth, (req, res) => {
  const sellerId = Number(req.body.seller_id);
  const rating = Number(req.body.rating);
  const comment = req.body.comment || null;

  if (!Number.isInteger(sellerId)) {
    return res.status(400).json({ error: 'seller_id is required' });
  }
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
    return res.status(400).json({ error: 'Rating must be a whole number from 1 to 5' });
  }
  if (sellerId === req.user.id) {
    return res.status(400).json({ error: 'You cannot review yourself' });
  }

  const seller = db.prepare("SELECT id FROM users WHERE id = ? AND role = 'seller'").get(sellerId);
  if (!seller) return res.status(404).json({ error: 'Seller not found' });

  const existing = db
    .prepare('SELECT id FROM reviews WHERE seller_id = ? AND reviewer_id = ?')
    .get(sellerId, req.user.id);
  if (existing) {
    return res.status(409).json({ error: 'You have already reviewed this seller' });
  }

  const result = db
    .prepare('INSERT INTO reviews (seller_id, reviewer_id, rating, comment) VALUES (?, ?, ?, ?)')
    .run(sellerId, req.user.id, rating, comment);

  res.status(201).json({ id: result.lastInsertRowid, seller_id: sellerId, rating, comment });
});

// GET /api/reviews/seller/:id  (public: reviews plus average and count)
router.get('/seller/:id', (req, res) => {
  const sellerId = Number(req.params.id);

  const summary = db
    .prepare('SELECT COUNT(*) AS review_count, ROUND(AVG(rating), 1) AS average_rating FROM reviews WHERE seller_id = ?')
    .get(sellerId);

  const reviews = db
    .prepare(`
      SELECT r.id, r.rating, r.comment, r.created_at, u.name AS reviewer_name
      FROM reviews r
      JOIN users u ON u.id = r.reviewer_id
      WHERE r.seller_id = ?
      ORDER BY r.created_at DESC
    `)
    .all(sellerId);

  res.json({
    seller_id: sellerId,
    average_rating: summary.average_rating || 0,
    review_count: summary.review_count,
    reviews
  });
});

module.exports = router;