const express = require('express');
const db = require('../config/database');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();

// Public seller reviews and average rating.
router.get('/seller/:sellerId', (req, res, next) => {
  try {
    const sellerId = Number(req.params.sellerId);
    if (!Number.isSafeInteger(sellerId) || sellerId <= 0) return res.status(400).json({ success: false, message: 'A valid seller ID is required.' });
    const seller = db.prepare('SELECT id, full_name FROM users WHERE id = ? AND role = ?').get(sellerId, 'seller');
    if (!seller) return res.status(404).json({ success: false, message: 'Seller not found.' });
    const summary = db.prepare('SELECT COUNT(*) AS review_count, ROUND(AVG(rating), 2) AS average_rating FROM reviews WHERE seller_id = ?').get(sellerId);
    const reviews = db.prepare(`
      SELECT r.id, r.rating, r.comment, r.created_at, u.full_name AS reviewer_name, r.listing_id
      FROM reviews r INNER JOIN users u ON u.id = r.reviewer_id
      WHERE r.seller_id = ? ORDER BY r.created_at DESC
    `).all(sellerId);
    res.json({ success: true, seller, summary, count: reviews.length, data: reviews });
  } catch (error) { next(error); }
});

router.post('/', requireAuth, (req, res, next) => {
  try {
    const sellerId = Number(req.body.seller_id);
    const listingId = req.body.listing_id == null ? null : Number(req.body.listing_id);
    const rating = Number(req.body.rating);
    const comment = req.body.comment == null ? null : String(req.body.comment).trim();

    if (!Number.isSafeInteger(sellerId) || sellerId <= 0 || !Number.isInteger(rating) || rating < 1 || rating > 5) {
      return res.status(400).json({ success: false, message: 'A valid seller_id and rating from 1 to 5 are required.' });
    }
    if (sellerId === req.user.id) return res.status(400).json({ success: false, message: 'You cannot review yourself.' });
    const seller = db.prepare("SELECT id FROM users WHERE id = ? AND role = 'seller'").get(sellerId);
    if (!seller) return res.status(404).json({ success: false, message: 'Seller not found.' });

    // A review is allowed only when this buyer has an order containing a listing from this seller.
    const purchase = listingId
      ? db.prepare(`
          SELECT 1 FROM order_items oi
          INNER JOIN orders o ON o.id = oi.order_id
          INNER JOIN listings l ON l.id = oi.listing_id
          WHERE o.buyer_id = ? AND l.seller_id = ? AND oi.listing_id = ?
          LIMIT 1
        `).get(req.user.id, sellerId, listingId)
      : db.prepare(`
          SELECT 1 FROM order_items oi
          INNER JOIN orders o ON o.id = oi.order_id
          INNER JOIN listings l ON l.id = oi.listing_id
          WHERE o.buyer_id = ? AND l.seller_id = ?
          LIMIT 1
        `).get(req.user.id, sellerId);
    if (!purchase) return res.status(403).json({ success: false, message: 'You can review only a seller you have purchased from.' });

    const result = db.prepare(`
      INSERT INTO reviews (reviewer_id, seller_id, listing_id, rating, comment)
      VALUES (?, ?, ?, ?, ?)
    `).run(req.user.id, sellerId, listingId, rating, comment);
    const data = db.prepare('SELECT id, reviewer_id, seller_id, listing_id, rating, comment, created_at FROM reviews WHERE id = ?')
      .get(Number(result.lastInsertRowid));
    res.status(201).json({ success: true, message: 'Review submitted successfully.', data });
  } catch (error) { next(error); }
});

module.exports = router;
