
const express = require('express');
const rateLimit = require('express-rate-limit');

const login = require('../controllers/loginController');
const logout = require('../controllers/logoutController');
const getMe = require('../controllers/getMeController');

const { protect } = require('../../../middlewares/authMiddleware');

const router = express.Router();

const loginLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 10,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
        success: false,
        message: 'Too many login attempts. Please try again later.'
    }
});

/**
 * @swagger
 * tags:
 *   name: Authentication
 *   description: Admin authentication APIs
 */

/**
 * @swagger
 * /api/auth/login:
 *   post:
 *     summary: Admin login
 *     tags: [Authentication]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               email:
 *                 type: string
 *                 example: admin@cleverpe.com
 *               password:
 *                 type: string
 *                 example: Admin@123
 *     responses:
 *       200:
 *         description: Login successful
 *       401:
 *         description: Invalid credentials
 */
router.post('/login', loginLimiter, login);

/**
 * @swagger
 * /api/auth/logout:
 *   post:
 *     summary: Admin logout
 *     description: Clears the JWT authentication cookie.
 *     tags: [Authentication]
 *     responses:
 *       200:
 *         description: Logout successful.
 */
router.post('/logout', logout);

/**
 * @swagger
 * /api/auth/me:
 *   get:
 *     summary: Get current admin
 *     description: Returns the currently authenticated admin user.
 *     tags: [Authentication]
 *     security:
 *       - cookieAuth: []
 *     responses:
 *       200:
 *         description: Current admin details retrieved successfully.
 *       401:
 *         description: Unauthorized. Missing, invalid, or expired JWT.
 *       500:
 *         description: Internal server error.
 */
router.get('/me', protect, getMe);

module.exports = router;
