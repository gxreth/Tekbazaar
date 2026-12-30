const express = require('express');
const db = require('../config/database');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();

// GET /api/v1/favourites
// Get the logged-in user's favourite listings.
router.get('/', requireAuth, (req, res, next) => {
  try {
    const favourites = db.prepare(`
      SELECT
        l.id,
        l.seller_id,
        l.title,
        l.description,
        l.category,
        l.price,
        l.hall_hostel,
        l.condition,
        l.image_url,
        l.status,
        f.created_at AS favourited_at
      FROM favourites f
      INNER JOIN listings l ON l.id = f.listing_id
      WHERE f.user_id = ?
      ORDER BY f.created_at DESC
    `).all(req.user.id);

    res.json({
      success: true,
      count: favourites.length,
      data: favourites
    });
  } catch (error) {
    next(error);
  }
});

// POST /api/v1/favourites
// Add a listing to the logged-in user's favourites.
router.post('/', requireAuth, (req, res, next) => {
  try {
    const listingId = Number(req.body.listing_id);

    if (!Number.isInteger(listingId) || listingId <= 0) {
      return res.status(400).json({
        success: false,
        message: 'A valid listing_id is required.'
      });
    }

    const listing = db.prepare(`
      SELECT id, seller_id, status
      FROM listings
      WHERE id = ?
    `).get(listingId);

    if (!listing || listing.status !== 'active') {
      return res.status(404).json({
        success: false,
        message: 'Active listing not found.'
      });
    }

    if (listing.seller_id === req.user.id) {
      return res.status(400).json({
        success: false,
        message: 'You cannot favourite your own listing.'
      });
    }

    const result = db.prepare(`
      INSERT OR IGNORE INTO favourites (user_id, listing_id)
      VALUES (?, ?)
    `).run(req.user.id, listingId);

    res.status(result.changes ? 201 : 200).json({
      success: true,
      message: result.changes
        ? 'Listing added to favourites.'
        : 'Listing is already in your favourites.'
    });
  } catch (error) {
    next(error);
  }
});

// DELETE /api/v1/favourites/:listingId
// Remove a listing from the logged-in user's favourites.
router.delete('/:listingId', requireAuth, (req, res, next) => {
  try {
    const listingId = Number(req.params.listingId);

    if (!Number.isInteger(listingId) || listingId <= 0) {
      return res.status(400).json({
        success: false,
        message: 'A valid listing ID is required.'
      });
    }

    const result = db.prepare(`
      DELETE FROM favourites
      WHERE user_id = ? AND listing_id = ?
    `).run(req.user.id, listingId);

    if (!result.changes) {
      return res.status(404).json({
        success: false,
        message: 'Favourite not found.'
      });
    }

    res.json({
      success: true,
      message: 'Listing removed from favourites.'
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
