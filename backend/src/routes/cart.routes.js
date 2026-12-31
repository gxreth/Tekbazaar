const express = require('express');
const db = require('../config/database');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();

function getCart(userId) {
  return db.prepare(`
    SELECT c.id, c.listing_id, c.quantity, l.title, l.price, l.image_url,
           l.hall_hostel, l.status, l.seller_id,
           ROUND(c.quantity * l.price, 2) AS line_total
    FROM cart_items c
    INNER JOIN listings l ON l.id = c.listing_id
    WHERE c.user_id = ?
    ORDER BY c.created_at DESC
  `).all(userId);
}

router.get('/', requireAuth, (req, res, next) => {
  try {
    const items = getCart(req.user.id);
    const total = Math.round(items.reduce((sum, item) => sum + (item.status === 'active' ? item.line_total : 0), 0) * 100) / 100;
    res.json({ success: true, count: items.length, total_amount: total, currency: 'GHS', data: items });
  } catch (error) { next(error); }
});

router.post('/', requireAuth, (req, res, next) => {
  try {
    const listingId = Number(req.body.listing_id);
    const quantity = req.body.quantity === undefined ? 1 : Number(req.body.quantity);
    if (!Number.isSafeInteger(listingId) || listingId <= 0 || !Number.isSafeInteger(quantity) || quantity <= 0) {
      return res.status(400).json({ success: false, message: 'A valid listing_id and positive integer quantity are required.' });
    }
    const listing = db.prepare('SELECT id, seller_id, status FROM listings WHERE id = ?').get(listingId);
    if (!listing || listing.status !== 'active') return res.status(404).json({ success: false, message: 'Active listing not found.' });
    if (listing.seller_id === req.user.id) return res.status(400).json({ success: false, message: 'You cannot add your own listing to the cart.' });
    db.prepare(`
      INSERT INTO cart_items (user_id, listing_id, quantity) VALUES (?, ?, ?)
      ON CONFLICT(user_id, listing_id) DO UPDATE SET quantity = excluded.quantity
    `).run(req.user.id, listingId, quantity);
    res.status(201).json({ success: true, message: 'Cart updated.', data: getCart(req.user.id) });
  } catch (error) { next(error); }
});

router.patch('/:listingId', requireAuth, (req, res, next) => {
  try {
    const listingId = Number(req.params.listingId);
    const quantity = Number(req.body.quantity);
    if (!Number.isSafeInteger(listingId) || listingId <= 0 || !Number.isSafeInteger(quantity) || quantity <= 0) {
      return res.status(400).json({ success: false, message: 'A valid listing ID and positive quantity are required.' });
    }
    const result = db.prepare('UPDATE cart_items SET quantity = ? WHERE user_id = ? AND listing_id = ?')
      .run(quantity, req.user.id, listingId);
    if (!result.changes) return res.status(404).json({ success: false, message: 'Cart item not found.' });
    res.json({ success: true, message: 'Cart quantity updated.', data: getCart(req.user.id) });
  } catch (error) { next(error); }
});

router.delete('/:listingId', requireAuth, (req, res, next) => {
  try {
    const listingId = Number(req.params.listingId);
    const result = db.prepare('DELETE FROM cart_items WHERE user_id = ? AND listing_id = ?').run(req.user.id, listingId);
    if (!result.changes) return res.status(404).json({ success: false, message: 'Cart item not found.' });
    res.json({ success: true, message: 'Item removed from cart.', data: getCart(req.user.id) });
  } catch (error) { next(error); }
});

router.delete('/', requireAuth, (req, res, next) => {
  try {
    db.prepare('DELETE FROM cart_items WHERE user_id = ?').run(req.user.id);
    res.json({ success: true, message: 'Cart cleared.' });
  } catch (error) { next(error); }
});

// Checkout the logged-in user's current cart using simulated payment only.
router.post('/checkout', requireAuth, (req, res, next) => {
  try {
    const paymentMethod = req.body.payment_method || 'simulated_momo';
    if (paymentMethod !== 'simulated_momo') return res.status(400).json({ success: false, message: 'Only simulated_momo is supported.' });

    const cart = getCart(req.user.id);
    if (!cart.length) return res.status(400).json({ success: false, message: 'Your cart is empty.' });
    const unavailable = cart.find(item => item.status !== 'active');
    if (unavailable) return res.status(409).json({ success: false, message: `Listing ${unavailable.listing_id} is no longer available.` });

    const total = Math.round(cart.reduce((sum, item) => sum + item.quantity * item.price, 0) * 100) / 100;
    const checkout = db.transaction(() => {
      const order = db.prepare(`
        INSERT INTO orders (buyer_id, total_amount, payment_method, payment_status, order_status)
        VALUES (?, ?, ?, 'pending', 'pending')
      `).run(req.user.id, total, paymentMethod);
      const orderId = Number(order.lastInsertRowid);
      const insert = db.prepare(`
        INSERT INTO order_items (order_id, listing_id, listing_title, quantity, unit_price)
        VALUES (?, ?, ?, ?, ?)
      `);
      for (const item of cart) insert.run(orderId, item.listing_id, item.title, item.quantity, item.price);
      db.prepare('DELETE FROM cart_items WHERE user_id = ?').run(req.user.id);
      return orderId;
    });
    const orderId = checkout();
    res.status(201).json({
      success: true,
      message: 'Checkout completed. Simulated payment remains pending; no money was charged.',
      data: { order_id: orderId, buyer_id: req.user.id, total_amount: total, currency: 'GHS', payment_method: paymentMethod, payment_status: 'pending', order_status: 'pending' }
    });
  } catch (error) { next(error); }
});

module.exports = router;
