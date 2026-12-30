
const express = require('express');
const db = require('../config/database');

const router = express.Router();

// Get all active meetup points
router.get('/', (req, res, next) => {
    try {
        const meetupPoints = db.prepare(`
            SELECT id, name, description
            FROM meetup_points
            WHERE is_active = 1
            ORDER BY name ASC
        `).all();

        res.status(200).json({
            success: true,
            count: meetupPoints.length,
            data: meetupPoints
        });
    } catch (error) {
        next(error);
    }
});

module.exports = router;
