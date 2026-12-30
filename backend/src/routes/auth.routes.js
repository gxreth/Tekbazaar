const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('../config/database');

const router = express.Router();

function makeToken(user) {
    return jwt.sign(
        { id: user.id, role: user.role },
        process.env.JWT_SECRET,
        { expiresIn: '7d' }
    );
}

// POST /api/v1/auth/signup
router.post('/signup', async (req, res, next) => {
    try {
        const { full_name, email, password, role, student_id } = req.body;

        if (!full_name || !email || !password) {
            return res.status(400).json({
                success: false,
                message: 'Full name, email and password are required.'
            });
        }

        if (typeof password !== 'string' || password.length < 6) {
            return res.status(400).json({
                success: false,
                message: 'Password must contain at least 6 characters.'
            });
        }

        if (!process.env.JWT_SECRET) {
            return res.status(500).json({
                success: false,
                message: 'Authentication configuration is missing.'
            });
        }

        const normalizedEmail = String(email).trim().toLowerCase();
        const normalizedName = String(full_name).trim();

        if (!normalizedName || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
            return res.status(400).json({
                success: false,
                message: 'Please provide a valid name and email address.'
            });
        }

        // Public registration cannot create admin accounts.
        const selectedRole = role || 'buyer';

        if (!['buyer', 'seller'].includes(selectedRole)) {
            return res.status(400).json({
                success: false,
                message: 'Registration role must be buyer or seller.'
            });
        }

        const existingUser = db.prepare(
            'SELECT id FROM users WHERE email = ?'
        ).get(normalizedEmail);

        if (existingUser) {
            return res.status(409).json({
                success: false,
                message: 'An account with this email already exists.'
            });
        }

        const passwordHash = await bcrypt.hash(password, 12);

        const result = db.prepare(`
            INSERT INTO users (full_name, email, password_hash, role, student_id)
            VALUES (?, ?, ?, ?, ?)
        `).run(
            normalizedName,
            normalizedEmail,
            passwordHash,
            selectedRole,
            student_id ? String(student_id).trim() : null
        );

        const user = {
            id: Number(result.lastInsertRowid),
            full_name: normalizedName,
            email: normalizedEmail,
            role: selectedRole
        };

        res.status(201).json({
            success: true,
            message: 'Account created successfully.',
            token: makeToken(user),
            user
        });
    } catch (error) {
        if (error.code === 'SQLITE_CONSTRAINT_UNIQUE') {
            return res.status(409).json({
                success: false,
                message: 'Email or student ID is already registered.'
            });
        }
        next(error);
    }
});

// POST /api/v1/auth/login
router.post('/login', async (req, res, next) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                success: false,
                message: 'Email and password are required.'
            });
        }

        if (!process.env.JWT_SECRET) {
            return res.status(500).json({
                success: false,
                message: 'Authentication configuration is missing.'
            });
        }

        const normalizedEmail = String(email).trim().toLowerCase();

        const user = db.prepare(`
            SELECT id, full_name, email, password_hash, role, is_verified
            FROM users
            WHERE email = ?
        `).get(normalizedEmail);

        if (!user || !(await bcrypt.compare(password, user.password_hash))) {
            return res.status(401).json({
                success: false,
                message: 'Invalid email or password.'
            });
        }

        const safeUser = {
            id: user.id,
            full_name: user.full_name,
            email: user.email,
            role: user.role,
            is_verified: Boolean(user.is_verified)
        };

        res.json({
            success: true,
            message: 'Login successful.',
            token: makeToken(safeUser),
            user: safeUser
        });
    } catch (error) {
        next(error);
    }
});

module.exports = router;
