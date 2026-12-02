const express = require('express');
const db = require('../config/db');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();

// POST /api/complaints
router.post('/', requireAuth, (req, res) => {
  const { message, listing_id, seller_id } = req.body;
  if (!message || !message.trim()) {
    return res.status(400).json({ error: 'Please describe the problem' });
  }

  let sellerId = seller_id ? Number(seller_id) : null;
  const listingId = listing_id ? Number(listing_id) : null;

  if (listingId && !sellerId) {
    const listing = db.prepare('SELECT seller_id FROM listings WHERE id = ?').get(listingId);
    if (!listing) return res.status(404).json({ error: 'Listing not found' });
    sellerId = listing.seller_id;
  }

  const result = db
    .prepare('INSERT INTO complaints (reporter_id, seller_id, listing_id, message) VALUES (?, ?, ?, ?)')
    .run(req.user.id, sellerId, listingId, message.trim());

  res.status(201).json({ id: result.lastInsertRowid, status: 'open' });
});

module.exports = router;