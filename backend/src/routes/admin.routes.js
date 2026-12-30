const express = require('express');
const db = require('../config/database');
const { requireAuth, requireRole } = require('../middleware/auth');

const router = express.Router();
router.use(requireAuth, requireRole('admin'));

// Overview metrics for the admin dashboard.
router.get('/dashboard', (req, res, next) => {
  try {
    const users = db.prepare('SELECT COUNT(*) AS total FROM users').get().total;
    const buyers = db.prepare("SELECT COUNT(*) AS total FROM users WHERE role = 'buyer'").get().total;
    const sellers = db.prepare("SELECT COUNT(*) AS total FROM users WHERE role = 'seller'").get().total;
    const listings = db.prepare('SELECT COUNT(*) AS total FROM listings').get().total;
    const activeListings = db.prepare("SELECT COUNT(*) AS total FROM listings WHERE status = 'active'").get().total;
    const orders = db.prepare('SELECT COUNT(*) AS total FROM orders').get().total;
    const openComplaints = db.prepare("SELECT COUNT(*) AS total FROM complaints WHERE status IN ('open', 'investigating')").get().total;
    const revenuePending = db.prepare("SELECT COALESCE(SUM(total_amount), 0) AS total FROM orders WHERE payment_status = 'pending'").get().total;
    res.json({ success: true, data: { users, buyers, sellers, listings, active_listings: activeListings, orders, open_complaints: openComplaints, pending_payment_value: revenuePending, currency: 'GHS' } });
  } catch (error) { next(error); }
});

router.get('/users', (req, res, next) => {
  try {
    const role = req.query.role;
    if (role && !['buyer', 'seller', 'admin'].includes(role)) return res.status(400).json({ success: false, message: 'Invalid user role.' });
    const data = role
      ? db.prepare('SELECT id, full_name, email, role, student_id, is_verified, created_at FROM users WHERE role = ? ORDER BY created_at DESC').all(role)
      : db.prepare('SELECT id, full_name, email, role, student_id, is_verified, created_at FROM users ORDER BY created_at DESC').all();
    res.json({ success: true, count: data.length, data });
  } catch (error) { next(error); }
});

router.patch('/users/:id/role', (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const role = req.body.role;
    if (!Number.isSafeInteger(id) || id <= 0) return res.status(400).json({ success: false, message: 'A valid user ID is required.' });
    if (!['buyer', 'seller', 'admin'].includes(role)) return res.status(400).json({ success: false, message: 'Invalid role.' });
    if (id === req.user.id && role !== 'admin') return res.status(400).json({ success: false, message: 'You cannot remove your own admin role.' });
    const result = db.prepare('UPDATE users SET role = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?').run(role, id);
    if (!result.changes) return res.status(404).json({ success: false, message: 'User not found.' });
    res.json({ success: true, message: 'User role updated.' });
  } catch (error) { next(error); }
});

router.patch('/users/:id/verification', (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const verified = req.body.is_verified;
    if (!Number.isSafeInteger(id) || id <= 0 || typeof verified !== 'boolean') return res.status(400).json({ success: false, message: 'A valid user ID and boolean is_verified value are required.' });
    const result = db.prepare("UPDATE users SET is_verified = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ? AND role = 'seller'").run(verified ? 1 : 0, id);
    if (!result.changes) return res.status(404).json({ success: false, message: 'Seller not found.' });
    res.json({ success: true, message: verified ? 'Seller verified.' : 'Seller verification removed.' });
  } catch (error) { next(error); }
});

router.get('/listings', (req, res, next) => {
  try {
    const status = req.query.status;
    const allowed = ['active', 'sold', 'removed'];
    if (status && !allowed.includes(status)) return res.status(400).json({ success: false, message: 'Invalid listing status.' });
    const data = status
      ? db.prepare('SELECT l.*, u.full_name AS seller_name FROM listings l JOIN users u ON u.id = l.seller_id WHERE l.status = ? ORDER BY l.created_at DESC').all(status)
      : db.prepare('SELECT l.*, u.full_name AS seller_name FROM listings l JOIN users u ON u.id = l.seller_id ORDER BY l.created_at DESC').all();
    res.json({ success: true, count: data.length, data });
  } catch (error) { next(error); }
});

router.patch('/listings/:id/status', (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const status = req.body.status;
    if (!Number.isSafeInteger(id) || id <= 0) return res.status(400).json({ success: false, message: 'A valid listing ID is required.' });
    if (!['active', 'sold', 'removed'].includes(status)) return res.status(400).json({ success: false, message: 'Invalid listing status.' });
    const result = db.prepare('UPDATE listings SET status = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?').run(status, id);
    if (!result.changes) return res.status(404).json({ success: false, message: 'Listing not found.' });
    res.json({ success: true, message: 'Listing status updated.' });
  } catch (error) { next(error); }
});

router.get('/orders', (req, res, next) => {
  try {
    const data = db.prepare(`
      SELECT o.*, u.full_name AS buyer_name, u.email AS buyer_email,
             COUNT(oi.id) AS item_count
      FROM orders o JOIN users u ON u.id = o.buyer_id
      LEFT JOIN order_items oi ON oi.order_id = o.id
      GROUP BY o.id ORDER BY o.created_at DESC
    `).all();
    res.json({ success: true, count: data.length, data });
  } catch (error) { next(error); }
});

module.exports = router;
