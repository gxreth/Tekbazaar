const express = require('express');
const db = require('../config/database');
const { requireAuth, requireRole } = require('../middleware/auth');

const router = express.Router();

// Users can report a listing and/or another user.
router.post('/', requireAuth, (req, res, next) => {
  try {
    const listingId = req.body.listing_id == null ? null : Number(req.body.listing_id);
    const accusedUserId = req.body.accused_user_id == null ? null : Number(req.body.accused_user_id);
    const description = String(req.body.description || '').trim();

    if (!description || description.length < 10 || description.length > 2000) {
      return res.status(400).json({ success: false, message: 'Description must contain between 10 and 2000 characters.' });
    }
    if (listingId !== null && (!Number.isSafeInteger(listingId) || listingId <= 0)) return res.status(400).json({ success: false, message: 'Invalid listing_id.' });
    if (accusedUserId !== null && (!Number.isSafeInteger(accusedUserId) || accusedUserId <= 0)) return res.status(400).json({ success: false, message: 'Invalid accused_user_id.' });
    if (listingId === null && accusedUserId === null) return res.status(400).json({ success: false, message: 'Report a listing or a user.' });
    if (listingId !== null && !db.prepare('SELECT id FROM listings WHERE id = ?').get(listingId)) return res.status(404).json({ success: false, message: 'Listing not found.' });
    if (accusedUserId !== null && !db.prepare('SELECT id FROM users WHERE id = ?').get(accusedUserId)) return res.status(404).json({ success: false, message: 'Reported user not found.' });

    const result = db.prepare(`
      INSERT INTO complaints (reporter_id, listing_id, accused_user_id, description)
      VALUES (?, ?, ?, ?)
    `).run(req.user.id, listingId, accusedUserId, description);
    const data = db.prepare('SELECT * FROM complaints WHERE id = ?').get(Number(result.lastInsertRowid));
    res.status(201).json({ success: true, message: 'Report submitted for review.', data });
  } catch (error) { next(error); }
});

// A user can see only their own submitted reports.
router.get('/mine', requireAuth, (req, res, next) => {
  try {
    const data = db.prepare('SELECT * FROM complaints WHERE reporter_id = ? ORDER BY created_at DESC').all(req.user.id);
    res.json({ success: true, count: data.length, data });
  } catch (error) { next(error); }
});

// Admin-only complaint queue.
router.get('/', requireAuth, requireRole('admin'), (req, res, next) => {
  try {
    const status = req.query.status;
    const valid = ['open', 'investigating', 'resolved', 'dismissed'];
    let data;
    if (status) {
      if (!valid.includes(status)) return res.status(400).json({ success: false, message: 'Invalid complaint status.' });
      data = db.prepare(`
        SELECT c.*, reporter.full_name AS reporter_name,
               accused.full_name AS accused_user_name, l.title AS listing_title
        FROM complaints c
        INNER JOIN users reporter ON reporter.id = c.reporter_id
        LEFT JOIN users accused ON accused.id = c.accused_user_id
        LEFT JOIN listings l ON l.id = c.listing_id
        WHERE c.status = ? ORDER BY c.created_at DESC
      `).all(status);
    } else {
      data = db.prepare(`
        SELECT c.*, reporter.full_name AS reporter_name,
               accused.full_name AS accused_user_name, l.title AS listing_title
        FROM complaints c
        INNER JOIN users reporter ON reporter.id = c.reporter_id
        LEFT JOIN users accused ON accused.id = c.accused_user_id
        LEFT JOIN listings l ON l.id = c.listing_id
        ORDER BY c.created_at DESC
      `).all();
    }
    res.json({ success: true, count: data.length, data });
  } catch (error) { next(error); }
});

router.patch('/:id/status', requireAuth, requireRole('admin'), (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const status = req.body.status;
    if (!Number.isSafeInteger(id) || id <= 0) return res.status(400).json({ success: false, message: 'A valid complaint ID is required.' });
    if (!['open', 'investigating', 'resolved', 'dismissed'].includes(status)) return res.status(400).json({ success: false, message: 'Invalid complaint status.' });
    const result = db.prepare('UPDATE complaints SET status = ? WHERE id = ?').run(status, id);
    if (!result.changes) return res.status(404).json({ success: false, message: 'Complaint not found.' });
    res.json({ success: true, message: 'Complaint status updated.', data: db.prepare('SELECT * FROM complaints WHERE id = ?').get(id) });
  } catch (error) { next(error); }
});

module.exports = router;
