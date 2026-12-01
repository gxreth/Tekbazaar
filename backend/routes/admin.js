const express = require('express');
const db = require('../config/db');
const { requireAuth, requireRole } = require('../middleware/auth');

const router = express.Router();
router.use(requireAuth, requireRole('admin'));

// GET /api/admin/stats  (numbers for the admin panel header)
router.get('/stats', (req, res) => {
  const openComplaints = db.prepare("SELECT COUNT(*) AS n FROM complaints WHERE status = 'open'").get().n;
  const pendingSellers = db
    .prepare("SELECT COUNT(*) AS n FROM users WHERE role = 'seller' AND status = 'pending'")
    .get().n;
  res.json({ open_complaints: openComplaints, pending_approval: pendingSellers });
});

// GET /api/admin/sellers?status=pending
router.get('/sellers', (req, res) => {
  const { status } = req.query;
  const sql = `SELECT id, name, email, is_verified, status, created_at FROM users WHERE role = 'seller'
               ${status ? 'AND status = ?' : ''} ORDER BY created_at DESC`;
  const sellers = status ? db.prepare(sql).all(status) : db.prepare(sql).all();
  res.json(sellers);
});

function setSellerStatus(id, status, verified) {
  return db
    .prepare("UPDATE users SET status = ?, is_verified = ? WHERE id = ? AND role = 'seller'")
    .run(status, verified, id);
}

// PATCH /api/admin/sellers/:id/approve
router.patch('/sellers/:id/approve', (req, res) => {
  const result = setSellerStatus(Number(req.params.id), 'active', 1);
  if (result.changes === 0) return res.status(404).json({ error: 'Seller not found' });
  res.json({ message: 'Seller approved' });
});

// PATCH /api/admin/sellers/:id/suspend
router.patch('/sellers/:id/suspend', (req, res) => {
  const result = setSellerStatus(Number(req.params.id), 'suspended', 0);
  if (result.changes === 0) return res.status(404).json({ error: 'Seller not found' });
  res.json({ message: 'Seller suspended' });
});

// GET /api/admin/complaints?status=open
router.get('/complaints', (req, res) => {
  const { status } = req.query;
  const sql = `
    SELECT c.id, c.message, c.status, c.created_at,
           c.listing_id, l.title AS listing_title,
           c.seller_id, s.name AS seller_name,
           r.name AS reporter_name
    FROM complaints c
    JOIN users r ON r.id = c.reporter_id
    LEFT JOIN users s ON s.id = c.seller_id
    LEFT JOIN listings l ON l.id = c.listing_id
    ${status ? 'WHERE c.status = ?' : ''}
    ORDER BY c.created_at DESC`;
  res.json(status ? db.prepare(sql).all(status) : db.prepare(sql).all());
});

// PATCH /api/admin/complaints/:id  body: { "status": "in_review" | "resolved" | "dismissed" }
router.patch('/complaints/:id', (req, res) => {
  const allowed = ['open', 'in_review', 'resolved', 'dismissed'];
  const { status } = req.body;
  if (!allowed.includes(status)) {
    return res.status(400).json({ error: 'Status must be one of: ' + allowed.join(', ') });
  }
  const result = db.prepare('UPDATE complaints SET status = ? WHERE id = ?').run(status, Number(req.params.id));
  if (result.changes === 0) return res.status(404).json({ error: 'Complaint not found' });
  res.json({ message: 'Complaint updated', status });
});

module.exports = router;