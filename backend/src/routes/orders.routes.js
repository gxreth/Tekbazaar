const express = require('express');
const db = require('../config/database');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();

// POST /api/v1/orders
// Create an order for the logged-in buyer.
router.post('/', requireAuth, (req, res, next) => {
    try {
        const { items, payment_method = 'simulated_momo' } = req.body;

        if (!Array.isArray(items) || items.length === 0) {
            return res.status(400).json({
                success: false,
                message: 'Your order must contain at least one item.'
            });
        }

        if (items.length > 50) {
            return res.status(400).json({
                success: false,
                message: 'An order cannot contain more than 50 items.'
            });
        }

        if (payment_method !== 'simulated_momo') {
            return res.status(400).json({
                success: false,
                message: 'Unsupported payment method.'
            });
        }

        const validatedItems = [];
        const seenListingIds = new Set();

        for (const item of items) {
            const listingId = Number(item.listing_id);
            const quantity = Number(item.quantity);

            if (
                !Number.isSafeInteger(listingId) ||
                listingId <= 0 ||
                !Number.isSafeInteger(quantity) ||
                quantity <= 0
            ) {
                return res.status(400).json({
                    success: false,
                    message: 'Each item requires a valid listing_id and positive integer quantity.'
                });
            }

            if (seenListingIds.has(listingId)) {
                return res.status(400).json({
                    success: false,
                    message: 'Duplicate listings are not allowed in one order.'
                });
            }

            seenListingIds.add(listingId);

            const listing = db.prepare(`
                SELECT id, seller_id, title, price, status
                FROM listings
                WHERE id = ?
            `).get(listingId);

            if (!listing || listing.status !== 'active') {
                return res.status(404).json({
                    success: false,
                    message: `Listing ${listingId} was not found or is unavailable.`
                });
            }

            if (Number(listing.seller_id) === Number(req.user.id)) {
                return res.status(400).json({
                    success: false,
                    message: 'You cannot purchase your own listing.'
                });
            }

            validatedItems.push({
                listing_id: listing.id,
                listing_title: listing.title,
                quantity,
                unit_price: Number(listing.price)
            });
        }

        const totalAmount = Math.round(
            validatedItems.reduce(
                (total, item) => total + item.quantity * item.unit_price,
                0
            ) * 100
        ) / 100;

        const createOrder = db.transaction(() => {
            const orderResult = db.prepare(`
                INSERT INTO orders (
                    buyer_id,
                    total_amount,
                    payment_method,
                    payment_status,
                    order_status
                )
                VALUES (?, ?, ?, 'pending', 'pending')
            `).run(
                req.user.id,
                totalAmount,
                payment_method
            );

            const orderId = Number(orderResult.lastInsertRowid);

            const insertItem = db.prepare(`
                INSERT INTO order_items (
                    order_id,
                    listing_id,
                    listing_title,
                    quantity,
                    unit_price
                )
                VALUES (?, ?, ?, ?, ?)
            `);

            for (const item of validatedItems) {
                insertItem.run(
                    orderId,
                    item.listing_id,
                    item.listing_title,
                    item.quantity,
                    item.unit_price
                );
            }

            return orderId;
        });

        const orderId = createOrder();

        res.status(201).json({
            success: true,
            message: 'Order created successfully. Payment is pending.',
            data: {
                order_id: orderId,
                buyer_id: req.user.id,
                total_amount: totalAmount,
                currency: 'GHS',
                payment_method,
                payment_status: 'pending',
                order_status: 'pending',
                items: validatedItems
            }
        });
    } catch (error) {
        next(error);
    }
});

// GET /api/v1/orders
// Get the logged-in buyer's order history.
router.get('/', requireAuth, (req, res, next) => {
    try {
        const orders = db.prepare(`
            SELECT
                o.id,
                o.total_amount,
                o.payment_method,
                o.payment_status,
                o.order_status,
                o.created_at,
                COUNT(oi.id) AS item_count
            FROM orders o
            LEFT JOIN order_items oi ON oi.order_id = o.id
            WHERE o.buyer_id = ?
            GROUP BY o.id
            ORDER BY o.created_at DESC, o.id DESC
        `).all(req.user.id);

        res.json({
            success: true,
            count: orders.length,
            data: orders
        });
    } catch (error) {
        next(error);
    }
});

// GET /api/v1/orders/:id
// Get one order belonging to the logged-in buyer.
router.get('/:id', requireAuth, (req, res, next) => {
    try {
        const orderId = Number(req.params.id);

        if (!Number.isSafeInteger(orderId) || orderId <= 0) {
            return res.status(400).json({
                success: false,
                message: 'A valid order ID is required.'
            });
        }

        const order = db.prepare(`
            SELECT
                id,
                buyer_id,
                total_amount,
                payment_method,
                payment_status,
                order_status,
                created_at
            FROM orders
            WHERE id = ? AND buyer_id = ?
        `).get(orderId, req.user.id);

        if (!order) {
            return res.status(404).json({
                success: false,
                message: 'Order not found.'
            });
        }

        const items = db.prepare(`
            SELECT
                id,
                listing_id,
                listing_title,
                quantity,
                unit_price
            FROM order_items
            WHERE order_id = ?
            ORDER BY id ASC
        `).all(orderId);

        res.json({
            success: true,
            data: {
                ...order,
                currency: 'GHS',
                items
            }
        });
    } catch (error) {
        next(error);
    }
});

module.exports = router;
