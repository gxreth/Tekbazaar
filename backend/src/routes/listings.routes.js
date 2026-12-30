const express = require('express');
const db = require('../config/database');
const { requireAuth, requireRole } = require('../middleware/auth');

const router = express.Router();

function positiveInt(value, fallback) {
  const n = Number(value);
  return Number.isSafeInteger(n) && n > 0 ? n : fallback;
}

function listingSelect(where = '') {
  return `
    SELECT l.id, l.seller_id, l.title, l.description, l.category,
           l.price, l.hall_hostel, l.condition, l.status, l.image_url,
           l.created_at, l.updated_at,
           u.full_name AS seller_name, u.is_verified AS seller_verified
    FROM listings l
    INNER JOIN users u ON u.id = l.seller_id
    ${where}
  `;
}

// Public marketplace search, filters and pagination.
router.get('/', (req, res, next) => {
  try {
    const page = positiveInt(req.query.page, 1);
    const limit = Math.min(positiveInt(req.query.limit, 20), 100);
    const offset = (page - 1) * limit;
    const conditions = ["l.status = 'active'"];
    const params = [];

    if (req.query.q) {
      conditions.push('(l.title LIKE ? OR l.description LIKE ?)');
      const term = `%${String(req.query.q).trim()}%`;
      params.push(term, term);
    }
    if (req.query.category) {
      conditions.push('LOWER(l.category) = LOWER(?)');
      params.push(String(req.query.category).trim());
    }
    if (req.query.hall_hostel) {
      conditions.push('LOWER(l.hall_hostel) LIKE LOWER(?)');
      params.push(`%${String(req.query.hall_hostel).trim()}%`);
    }
    if (req.query.condition) {
      conditions.push('LOWER(l.condition) = LOWER(?)');
      params.push(String(req.query.condition).trim());
    }
    if (req.query.min_price !== undefined) {
      const min = Number(req.query.min_price);
      if (!Number.isFinite(min) || min < 0) {
        return res.status(400).json({ success: false, message: 'min_price must be a non-negative number.' });
      }
      conditions.push('l.price >= ?');
      params.push(min);
    }
    if (req.query.max_price !== undefined) {
      const max = Number(req.query.max_price);
      if (!Number.isFinite(max) || max < 0) {
        return res.status(400).json({ success: false, message: 'max_price must be a non-negative number.' });
      }
      conditions.push('l.price <= ?');
      params.push(max);
    }

    const where = `WHERE ${conditions.join(' AND ')}`;
    const sortOptions = {
      newest: 'l.created_at DESC, l.id DESC',
      price_asc: 'l.price ASC, l.id DESC',
      price_desc: 'l.price DESC, l.id DESC'
    };
    const sort = sortOptions[req.query.sort] || sortOptions.newest;
    const count = db.prepare(`SELECT COUNT(*) AS total FROM listings l ${where}`).get(...params).total;
    const data = db.prepare(`${listingSelect(where)} ORDER BY ${sort} LIMIT ? OFFSET ?`)
      .all(...params, limit, offset);

    res.json({
      success: true,
      count: data.length,
      pagination: { page, limit, total: count, total_pages: Math.ceil(count / limit) },
      data
    });
  } catch (error) { next(error); }
});

// Seller's own listings. Keep before /:id.
router.get('/mine', requireAuth, requireRole('seller', 'admin'), (req, res, next) => {
  try {
    const data = db.prepare(`${listingSelect('WHERE l.seller_id = ?')} ORDER BY l.created_at DESC`)
      .all(req.user.id);
    res.json({ success: true, count: data.length, data });
  } catch (error) { next(error); }
});

router.get('/:id', (req, res, next) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isSafeInteger(id) || id <= 0) {
      return res.status(400).json({ success: false, message: 'A valid listing ID is required.' });
    }
    const listing = db.prepare(`${listingSelect('WHERE l.id = ? AND l.status = ?')}`).get(id, 'active');
    if (!listing) return res.status(404).json({ success: false, message: 'Listing not found.' });
    res.json({ success: true, data: listing });
  } catch (error) { next(error); }
});

router.post('/', requireAuth, requireRole('seller', 'admin'), (req, res, next) => {
  try {
    const { title, description = '', category, price, hall_hostel = null, condition = 'new', image_url = null } = req.body;
    const numericPrice = Number(price);
    if (!title || !category || price === undefined || !Number.isFinite(numericPrice) || numericPrice < 0) {
      return res.status(400).json({ success: false, message: 'Title, category and a valid non-negative price are required.' });
    }
    if (String(title).trim().length > 120 || String(category).trim().length > 80) {
      return res.status(400).json({ success: false, message: 'Title or category is too long.' });
    }
    if (!['new', 'used'].includes(String(condition).toLowerCase())) {
      return res.status(400).json({ success: false, message: 'Condition must be new or used.' });
    }
    const result = db.prepare(`
      INSERT INTO listings (seller_id, title, description, category, price, hall_hostel, condition, image_url)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `).run(req.user.id, String(title).trim(), String(description).trim(), String(category).trim(),
      numericPrice, hall_hostel ? String(hall_hostel).trim() : null, String(condition).toLowerCase(),
      image_url ? String(image_url).trim() : null);
    const data = db.prepare(`${listingSelect('WHERE l.id = ?')}`).get(Number(result.lastInsertRowid));
    res.status(201).json({ success: true, message: 'Listing created successfully.', data });
  } catch (error) { next(error); }
});

router.patch('/:id', requireAuth, requireRole('seller', 'admin'), (req, res, next) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isSafeInteger(id) || id <= 0) return res.status(400).json({ success: false, message: 'A valid listing ID is required.' });
    const existing = db.prepare('SELECT * FROM listings WHERE id = ?').get(id);
    if (!existing || (req.user.role !== 'admin' && existing.seller_id !== req.user.id)) {
      return res.status(404).json({ success: false, message: 'Listing not found.' });
    }
    const allowed = ['title', 'description', 'category', 'price', 'hall_hostel', 'condition', 'image_url', 'status'];
    const updates = [];
    const values = [];
    for (const field of allowed) {
      if (Object.prototype.hasOwnProperty.call(req.body, field)) {
        let value = req.body[field];
        if (field === 'price') {
          value = Number(value);
          if (!Number.isFinite(value) || value < 0) return res.status(400).json({ success: false, message: 'Price must be a non-negative number.' });
        }
        if (field === 'status' && !['active', 'sold', 'removed'].includes(value)) {
          return res.status(400).json({ success: false, message: 'Invalid listing status.' });
        }
        if (field === 'condition' && !['new', 'used'].includes(String(value).toLowerCase())) {
          return res.status(400).json({ success: false, message: 'Condition must be new or used.' });
        }
        if (['title', 'category'].includes(field) && !String(value || '').trim()) {
          return res.status(400).json({ success: false, message: `${field} cannot be empty.` });
        }
        updates.push(`${field} = ?`);
        values.push(typeof value === 'string' ? value.trim() : value);
      }
    }
    if (!updates.length) return res.status(400).json({ success: false, message: 'Provide at least one field to update.' });
    updates.push('updated_at = CURRENT_TIMESTAMP');
    db.prepare(`UPDATE listings SET ${updates.join(', ')} WHERE id = ?`).run(...values, id);
    const data = db.prepare(`${listingSelect('WHERE l.id = ?')}`).get(id);
    res.json({ success: true, message: 'Listing updated successfully.', data });
  } catch (error) { next(error); }
});

router.delete('/:id', requireAuth, requireRole('seller', 'admin'), (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const listing = db.prepare('SELECT id, seller_id FROM listings WHERE id = ?').get(id);
    if (!listing || (req.user.role !== 'admin' && listing.seller_id !== req.user.id)) {
      return res.status(404).json({ success: false, message: 'Listing not found.' });
    }
    db.prepare("UPDATE listings SET status = 'removed', updated_at = CURRENT_TIMESTAMP WHERE id = ?").run(id);
    res.json({ success: true, message: 'Listing removed successfully.' });
  } catch (error) { next(error); }
});

module.exports = router;
