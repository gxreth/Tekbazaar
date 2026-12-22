const express = require('express');
const db = require('../config/database');

const router = express.Router();

router.get('/', (req, res) => {
    try {
        db.prepare('SELECT 1').get();

        res.status(200).json({
            success: true,
            message: 'TekBazaar API is running successfully.',
            database: 'connected',
            timestamp: new Date().toISOString()
        });
    } catch (error) {
        res.status(503).json({
            success: false,
            message: 'Database connection failed.',
            database: 'disconnected'
        });
    }
});

module.exports = router;