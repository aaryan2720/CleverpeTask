
const express = require('express');

const createLender = require('../controllers/createLenderController');
const getAllLenders = require('../controllers/getAllLendersController');
const getLenderById = require('../controllers/getLenderByIdController');
const updateLender = require('../controllers/updateLenderController');
const deleteLender = require('../controllers/deleteLenderController');

const {
    protect,
    adminOnly
} = require('../../../middlewares/authMiddleware');

const router = express.Router();

// All lender routes require Admin authentication
router.use(protect, adminOnly);
/**
 * @swagger
 * tags:
 *   name: Lenders
 *   description: Lender management APIs
 */

/**
 * @swagger
 * /api/lenders:
 *   post:
 *     summary: Create a lender
 *     tags: [Lenders]
 *     security:
 *       - cookieAuth: []
 *     responses:
 *       201:
 *         description: Lender created successfully
 *       400:
 *         description: Validation error
 *       409:
 *         description: Lender code already exists
 */
router.post('/', createLender);
/**
 * @swagger
 * /api/lenders:
 *   get:
 *     summary: Get all lenders
 *     tags: [Lenders]
 *     security:
 *       - cookieAuth: []
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           enum: [ACTIVE, INACTIVE]
 *     responses:
 *       200:
 *         description: Lenders fetched successfully
 */
router.get('/', getAllLenders);

/**
 * @swagger
 * /api/lenders/{id}:
 *   get:
 *     summary: Get lender by ID
 *     tags: [Lenders]
 *     security:
 *       - cookieAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Lender fetched successfully
 *       404:
 *         description: Lender not found
 */
router.get('/:id', getLenderById);

/**
 * @swagger
 * /api/lenders/{id}:
 *   put:
 *     summary: Update lender
 *     tags: [Lenders]
 *     security:
 *       - cookieAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Lender updated successfully
 *       404:
 *         description: Lender not found
 *       409:
 *         description: Lender code already exists
 */
router.put('/:id', updateLender);

/**
 * @swagger
 * /api/lenders/{id}:
 *   delete:
 *     summary: Delete lender
 *     tags: [Lenders]
 *     security:
 *       - cookieAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Lender deleted successfully
 *       404:
 *         description: Lender not found
 */
router.delete('/:id', deleteLender);

module.exports = router;
