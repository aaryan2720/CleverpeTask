
const express = require('express');
const createMerchant = require('../controllers/createMerchantController');
const getAllMerchants = require('../controllers/getAllMerchantsController');
const getMerchantById = require('../controllers/getMerchantByIdController');
const updateMerchant = require('../controllers/updateMerchantController');
const deleteMerchant = require('../controllers/deleteMerchantController');


const {
    protect,
    adminOnly
} = require('../../../middlewares/authMiddleware');

const router = express.Router();

// All merchant routes require an authenticated admin
router.use(protect, adminOnly);
/**
 * @swagger
 * tags:
 *   name: Merchants
 *   description: Merchant management APIs
 */

/**
 * @swagger
 * /api/merchants:
 *   post:
 *     summary: Create a merchant
 *     tags: [Merchants]
 *     security:
 *       - cookieAuth: []
 *     responses:
 *       201:
 *         description: Merchant created successfully
 *       400:
 *         description: Validation error
 *       409:
 *         description: Merchant email already exists
 */
router.post('/', createMerchant);
/**
 * @swagger
 * /api/merchants:
 *   get:
 *     summary: Get all merchants
 *     tags: [Merchants]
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
 *       - in: query
 *         name: city
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Merchants fetched successfully
 */
router.get('/', getAllMerchants);
/**
 * @swagger
 * /api/merchants/{id}:
 *   get:
 *     summary: Get merchant by ID
 *     tags: [Merchants]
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
 *         description: Merchant fetched successfully
 *       404:
 *         description: Merchant not found
 */
router.get('/:id', getMerchantById);

/**
 * @swagger
 * /api/merchants/{id}:
 *   put:
 *     summary: Update merchant
 *     tags: [Merchants]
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
 *         description: Merchant updated successfully
 *       404:
 *         description: Merchant not found
 *       409:
 *         description: Merchant email already exists
 */
router.put('/:id', updateMerchant);

/**
 * @swagger
 * /api/merchants/{id}:
 *   delete:
 *     summary: Delete merchant
 *     tags: [Merchants]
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
 *         description: Merchant deleted successfully
 *       404:
 *         description: Merchant not found
 */
router.delete('/:id', deleteMerchant);

module.exports = router;
