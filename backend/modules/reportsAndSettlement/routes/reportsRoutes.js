const express = require('express');

const { getAllSettlement } = require('../controllers/getAllSettlement');
const { getSettlementCalculationOverview } = require('../controllers/settlementCalculationOverview');
const { downloadSettlementExcel } = require('../controllers/settlementExcel');
const {
    protect,
    adminOnly
} = require('../../../middlewares/authMiddleware');

const router = express.Router();

// All reports & settlements routes require Admin authentication
router.use(protect, adminOnly);

/**
 * @swagger
 * /api/reports/overview:
 *   get:
 *     summary: Get settlement calculation overview totals for the selected period
 *     tags: [Reports & Settlements]
 *     security:
 *       - cookieAuth: []
 *     parameters:
 *       - $ref: '#/components/parameters/StartDateParam'
 *       - $ref: '#/components/parameters/EndDateParam'
 *       - $ref: '#/components/parameters/StartDateCamelParam'
 *       - $ref: '#/components/parameters/EndDateCamelParam'
 *       - $ref: '#/components/parameters/RangeParam'
 *     responses:
 *       200:
 *         description: Settlement calculation overview fetched successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                 data:
 *                   type: object
 *                   properties:
 *                     totalOrderAmount:
 *                       type: number
 *                     processingFee:
 *                       type: number
 *                     merchantSettlementAmount:
 *                       type: number
 *                     pendingSettlementAmount:
 *                       type: number
 *                     failedSettlementAmount:
 *                       type: number
 *                     totalDownPayment:
 *                       type: number
 *                     totalFinancedAmount:
 *                       type: number
 *                     counts:
 *                       type: object
 *       400:
 *         $ref: '#/components/responses/BadRequestError'
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       403:
 *         $ref: '#/components/responses/ForbiddenError'
 *       500:
 *         $ref: '#/components/responses/ServerError'
 */
router.get('/overview', getSettlementCalculationOverview);

/**
 * @swagger
 * /api/reports/settlements:
 *   get:
 *     summary: Get paginated settlement records with date filter, search, status filter, and sorting
 *     tags: [Reports & Settlements]
 *     security:
 *       - cookieAuth: []
 *     parameters:
 *       - $ref: '#/components/parameters/StartDateParam'
 *       - $ref: '#/components/parameters/EndDateParam'
 *       - $ref: '#/components/parameters/StartDateCamelParam'
 *       - $ref: '#/components/parameters/EndDateCamelParam'
 *       - $ref: '#/components/parameters/RangeParam'
 *       - in: query
 *         name: page
 *         required: false
 *         schema:
 *           type: integer
 *           minimum: 1
 *           default: 1
 *         description: Page number
 *       - in: query
 *         name: limit
 *         required: false
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 100
 *           default: 10
 *         description: Number of records per page
 *       - in: query
 *         name: search
 *         required: false
 *         schema:
 *           type: string
 *         description: Search by Order ID, Customer, Merchant, Lender, or Transaction Reference
 *       - in: query
 *         name: status
 *         required: false
 *         schema:
 *           type: string
 *           enum: [PENDING, PROCESSING, PAID, Completed, FAILED]
 *         description: Filter by settlement status
 *       - in: query
 *         name: sortBy
 *         required: false
 *         schema:
 *           type: string
 *           enum: [orderDate, status, settlementStatus, paymentStatus, orderAmount, settlementAmount, settlementDate, orderId]
 *           default: orderDate
 *         description: Field to sort by
 *       - in: query
 *         name: sortOrder
 *         required: false
 *         schema:
 *           type: string
 *           enum: [asc, desc]
 *           default: desc
 *         description: Sort direction
 *     responses:
 *       200:
 *         description: Settlement records fetched successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                 data:
 *                   type: array
 *                   items:
 *                     type: object
 *                 pagination:
 *                   type: object
 *                   properties:
 *                     currentPage:
 *                       type: integer
 *                     limit:
 *                       type: integer
 *                     totalRecords:
 *                       type: integer
 *                     totalPages:
 *                       type: integer
 *                     hasNextPage:
 *                       type: boolean
 *                     hasPrevPage:
 *                       type: boolean
 *       400:
 *         $ref: '#/components/responses/BadRequestError'
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       403:
 *         $ref: '#/components/responses/ForbiddenError'
 *       500:
 *         $ref: '#/components/responses/ServerError'
 */
router.get('/settlements', getAllSettlement);

/**
 * @swagger
 * /api/reports/export:
 *   get:
 *     summary: Download a formatted Excel (.xlsx) settlement report for the selected date range
 *     tags: [Reports & Settlements]
 *     security:
 *       - cookieAuth: []
 *     parameters:
 *       - $ref: '#/components/parameters/StartDateParam'
 *       - $ref: '#/components/parameters/EndDateParam'
 *       - $ref: '#/components/parameters/StartDateCamelParam'
 *       - $ref: '#/components/parameters/EndDateCamelParam'
 *       - $ref: '#/components/parameters/RangeParam'
 *       - in: query
 *         name: search
 *         required: false
 *         schema:
 *           type: string
 *         description: Optional search filter
 *       - in: query
 *         name: status
 *         required: false
 *         schema:
 *           type: string
 *           enum: [PENDING, PROCESSING, PAID, Completed, FAILED]
 *         description: Optional settlement status filter
 *     responses:
 *       200:
 *         description: Formatted .xlsx settlement report file
 *         content:
 *           application/vnd.openxmlformats-officedocument.spreadsheetml.sheet:
 *             schema:
 *               type: string
 *               format: binary
 *       400:
 *         $ref: '#/components/responses/BadRequestError'
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       403:
 *         $ref: '#/components/responses/ForbiddenError'
 *       500:
 *         $ref: '#/components/responses/ServerError'
 */
router.get('/export', downloadSettlementExcel);

module.exports = router;

