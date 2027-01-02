const express = require('express');
const db = require('../config/db');
const opts = require('../config/options');
const { requireAuth, requireActiveSeller } = require('../middleware/auth');
const { uploadPhotos, removeFiles } = require('../middleware/upload');

const router = express.Router();
const STATUSES = ['available', 'reserved', 'sold'];

const BASE_SELECT = `
  SELECT l.*, u.name AS seller_name, u.is_verified AS seller_verified,
    (SELECT ROUND(AVG(rating), 1) FROM reviews WHERE seller_id = l.seller_id) AS seller_rating,
    (SELECT COUNT(*) FROM reviews WHERE seller_id = l.seller_id) AS seller_review_count,
    (SELECT url FROM listing_photos WHERE listing_id = l.id ORDER BY position LIMIT 1) AS photo_url
  FROM listings l JOIN users u ON u.id = l.seller_id`;

function validate(b, partial = false) {
  const errors = {};
  const need = (k) => !partial || b[k] !== undefined;
  if (need('title') && !String(b.title || '').trim()) errors.title = 'Please enter a title';
  if (need('category') && !opts.categories.includes(b.category)) errors.category = 'Please choose a category';
  if (need('price')) {
    const p = Number(b.price);
    if (!(p > 0)) errors.price = 'Price must be greater than 0';
  }
  if (need('hall') && !opts.halls.includes(b.hall)) errors.hall = 'Please choose a hall or hostel';
  if (need('meetup_point') && !opts.meetupPoints.includes(b.meetup_point)) errors.meetup_point = 'Please choose a meetup point';
  if (b.condition && !opts.conditions.includes(b.condition)) errors.condition = 'Please choose a valid condition';
  if (b.status !== undefined && !STATUSES.includes(b.status)) errors.status = 'Status must be available, reserved or sold';
  return errors;
}
function photosOf(id) {
  return db.prepare('SELECT id, url, alt FROM listing_photos WHERE listing_id = ? ORDER BY position, id').all(id);
}

function syncCover(id) {
  const first = db
    .prepare('SELECT url, alt FROM listing_photos WHERE listing_id = ? ORDER BY position, id LIMIT 1')
    .get(id);
  db.prepare('UPDATE listings SET image_url = ?, image_alt = ? WHERE id = ?')
    .run(first ? first.url : null, first ? first.alt : null, id);
}
// GET /api/listings?search=&category=&hall=&minPrice=&maxPrice=&status=
router.get('/', (req, res) => {
  const { search, category, hall, minPrice, maxPrice, status } = req.query;
  const where = ["u.status = 'active'"];
  const params = [];
  if (search) { where.push('(l.title LIKE ? OR l.description LIKE ?)'); params.push(`%${search}%`, `%${search}%`); }
  if (category) { where.push('l.category = ?'); params.push(category); }
  if (hall) { where.push('l.hall = ?'); params.push(hall); }
  if (minPrice) { where.push('l.price >= ?'); params.push(Number(minPrice)); }
  if (maxPrice) { where.push('l.price <= ?'); params.push(Number(maxPrice)); }
  if (status) { where.push('l.status = ?'); params.push(status); }
  const rows = db.prepare(`${BASE_SELECT} WHERE ${where.join(' AND ')} ORDER BY l.created_at DESC`).all(...params);
  res.json(rows);
});

// GET /api/listings/mine  (seller dashboard: stats plus own listings)
router.get('/mine', requireAuth, (req, res) => {
  const listings = db.prepare(`${BASE_SELECT} WHERE l.seller_id = ? ORDER BY l.created_at DESC`).all(req.user.id);
  const count = (s) => listings.filter((l) => l.status === s).length;
  const soldThisWeek = db
    .prepare("SELECT COUNT(*) AS n FROM listings WHERE seller_id = ? AND status = 'sold' AND sold_at >= datetime('now','-7 days')")
    .get(req.user.id).n;
  res.json({ stats: { active: count('available'), reserved: count('reserved'), sold_this_week: soldThisWeek }, listings });
});

// GET /api/listings/:id
router.get('/:id', (req, res) => {
  const listing = db.prepare(`${BASE_SELECT} WHERE l.id = ?`).get(Number(req.params.id));
  if (!listing) return res.status(404).json({ error: 'Listing not found' });
  res.json({ ...listing, photos: photosOf(listing.id) });
});

// POST /api/listings  (multipart form: fields + photos + alt)
router.post('/', requireAuth, requireActiveSeller, uploadPhotos, (req, res) => {
  const files = req.files || [];
  const alts = [].concat(req.body.alt || []);
  const errors = validate(req.body);
  if (!files.length) errors.photos = 'Add at least one photo';
  else if (files.some((_, i) => !String(alts[i] || '').trim())) errors.alt = 'Add alt text for every photo';

  const urls = files.map((f) => `/uploads/${f.filename}`);
  if (Object.keys(errors).length) {
    removeFiles(urls);
    return res.status(400).json({ error: 'Please fix the highlighted fields', errors });
  }

  const b = req.body;
  const create = db.transaction(() => {
    const r = db
      .prepare(`INSERT INTO listings (seller_id, title, description, category, price, hall, condition, meetup_point, image_url, image_alt)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`)
      .run(req.user.id, b.title.trim(), b.description || null, b.category, Number(b.price), b.hall,
           b.condition || null, b.meetup_point, urls[0], alts[0].trim());
    const id = Number(r.lastInsertRowid);
    const ins = db.prepare('INSERT INTO listing_photos (listing_id, url, alt, position) VALUES (?, ?, ?, ?)');
    urls.forEach((u, i) => ins.run(id, u, alts[i].trim(), i));
    return id;
  });
  const id = create();
  res.status(201).json({ ...db.prepare(`${BASE_SELECT} WHERE l.id = ?`).get(id), photos: photosOf(id) });
});

function loadOwned(req, res) {
  const l = db.prepare('SELECT * FROM listings WHERE id = ?').get(Number(req.params.id));
  if (!l) { res.status(404).json({ error: 'Listing not found' }); return null; }
  if (l.seller_id !== req.user.id && req.user.role !== 'admin') {
    res.status(403).json({ error: 'You can only change your own listings' });
    return null;
  }
  return l;
}

// PUT /api/listings/:id  (JSON body, send only the fields to change)
router.put('/:id', requireAuth, (req, res) => {
  const l = loadOwned(req, res);
  if (!l) return;
  const errors = validate(req.body, true);
  if (Object.keys(errors).length) return res.status(400).json({ error: 'Please fix the highlighted fields', errors });

  const m = { ...l, ...req.body };
    db.prepare(`UPDATE listings SET title=?, description=?, category=?, price=?, hall=?, condition=?, meetup_point=?, status=?,
              sold_at = CASE WHEN ? = 'sold' AND sold_at IS NULL THEN datetime('now')
                             WHEN ? != 'sold' THEN NULL
                             ELSE sold_at END
              WHERE id=?`)
    .run(String(m.title).trim(), m.description, m.category, Number(m.price), m.hall, m.condition, m.meetup_point, m.status, m.status, m.status, l.id);
  res.json({ ...db.prepare(`${BASE_SELECT} WHERE l.id = ?`).get(l.id), photos: photosOf(l.id) });
});

// DELETE /api/listings/:id
router.delete('/:id', requireAuth, (req, res) => {
  const l = loadOwned(req, res);
  if (!l) return;
  const urls = photosOf(l.id).map((p) => p.url);
  try {
    db.prepare('DELETE FROM listings WHERE id = ?').run(l.id);
  } catch (e) {
    return res.status(409).json({ error: 'This listing has orders or complaints. Mark it as sold instead of deleting it.' });
  }
  removeFiles(urls);
  res.json({ message: 'Listing removed' });
});

// POST /api/listings/:id/photos  (add photos later)
router.post('/:id/photos', requireAuth, uploadPhotos, (req, res) => {
  const l = loadOwned(req, res);
  const files = req.files || [];
  if (!l) return removeFiles(files.map((f) => `/uploads/${f.filename}`));
  const alts = [].concat(req.body.alt || []);
  if (!files.length || files.some((_, i) => !String(alts[i] || '').trim())) {
    removeFiles(files.map((f) => `/uploads/${f.filename}`));
    return res.status(400).json({ error: 'Add a photo and alt text for each photo' });
  }
  const total = photosOf(l.id).length;
  if (total + files.length > 5) {
    removeFiles(files.map((f) => `/uploads/${f.filename}`));
    return res.status(400).json({ error: 'A listing can have at most 5 photos' });
  }
  const ins = db.prepare('INSERT INTO listing_photos (listing_id, url, alt, position) VALUES (?, ?, ?, ?)');
  files.forEach((f, i) => ins.run(l.id, `/uploads/${f.filename}`, alts[i].trim(), total + i));
  res.status(201).json(photosOf(l.id));
});

// DELETE /api/listings/:id/photos/:photoId  (a listing keeps at least one photo)
router.delete('/:id/photos/:photoId', requireAuth, (req, res) => {
  const l = loadOwned(req, res);
  if (!l) return;
  const photos = photosOf(l.id);
  const photo = photos.find((p) => p.id === Number(req.params.photoId));
  if (!photo) return res.status(404).json({ error: 'Photo not found' });
  if (photos.length === 1) return res.status(400).json({ error: 'A listing needs at least one photo' });
   db.prepare('DELETE FROM listing_photos WHERE id = ?').run(photo.id);
  syncCover(l.id);
  removeFiles([photo.url]);
  res.json(photosOf(l.id));
});

module.exports = router;