const express = require('express');

const { getKpiMetrics } = require('../controllers/kpiMetrics');
const { getMerchantSettlementOverview } = require('../controllers/merchantSettlementOverview');
const { getOrdersOverTime } = require('../controllers/ordersOverTime');
const { getTopMerchantsBySales } = require('../controllers/topMerchantBySales');
const { getLenderFinanceMix } = require('../controllers/lenderFinanceMix');
const { getOrderStatusDistribution } = require('../controllers/orderStatusDistribution');
const {
    protect,
    adminOnly
} = require('../../../middlewares/authMiddleware');

const router = express.Router();

// All dashboard routes require Admin authentication
router.use(protect, adminOnly);

/**
 * @swagger
 * /api/dashboard/kpi-metrics:
 *   get:
 *     summary: Get dashboard KPI metrics and period-over-period percentage changes
 *     tags: [Dashboard]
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
 *         description: Dashboard KPI metrics fetched successfully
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
 *                     totalOrders:
 *                       type: integer
 *                     totalOrderChange:
 *                       type: number
 *                       format: float
 *                     totalOrderValue:
 *                       type: number
 *                     totalOrderValueChange:
 *                       type: number
 *                       format: float
 *                     totalMerchant:
 *                       type: integer
 *                     totalMerchantChange:
 *                       type: number
 *                       format: float
 *                     totalCustomer:
 *                       type: integer
 *                     totalCustomerChange:
 *                       type: number
 *                       format: float
 *       400:
 *         $ref: '#/components/responses/BadRequestError'
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       403:
 *         $ref: '#/components/responses/ForbiddenError'
 *       500:
 *         $ref: '#/components/responses/ServerError'
 */
router.get('/kpi-metrics', getKpiMetrics);

/**
 * @swagger
 * /api/dashboard/settlement-overview:
 *   get:
 *     summary: Get merchant settlement overview totals and merchant/lender breakdowns
 *     tags: [Dashboard]
 *     security:
 *       - cookieAuth: []
 *     parameters:
 *       - $ref: '#/components/parameters/StartDateParam'
 *       - $ref: '#/components/parameters/EndDateParam'
 *       - $ref: '#/components/parameters/StartDateCamelParam'
 *       - $ref: '#/components/parameters/EndDateCamelParam'
 *       - $ref: '#/components/parameters/RangeParam'
 *       - in: query
 *         name: merchantId
 *         required: false
 *         schema:
 *           type: string
 *         description: Optional Merchant ObjectId filter
 *       - in: query
 *         name: lenderId
 *         required: false
 *         schema:
 *           type: string
 *         description: Optional Lender ObjectId filter
 *     responses:
 *       200:
 *         description: Merchant settlement overview fetched successfully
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
 *                     totalSettlements:
 *                       type: number
 *                     completedSettlements:
 *                       type: number
 *                     pendingSettlements:
 *                       type: number
 *                     failedSettlements:
 *                       type: number
 *                     counts:
 *                       type: object
 *                       properties:
 *                         total:
 *                           type: integer
 *                         completed:
 *                           type: integer
 *                         pending:
 *                           type: integer
 *                         processing:
 *                           type: integer
 *                         failed:
 *                           type: integer
 *                     financialSummary:
 *                       type: object
 *                       properties:
 *                         totalOrderAmount:
 *                           type: number
 *                         totalDownPayment:
 *                           type: number
 *                         totalFinancedAmount:
 *                           type: number
 *                         totalDeductions:
 *                           type: number
 *                         netPayableToMerchants:
 *                           type: number
 *                     merchantBreakdown:
 *                       type: array
 *                       items:
 *                         type: object
 *                     lenderBreakdown:
 *                       type: array
 *                       items:
 *                         type: object
 *       400:
 *         $ref: '#/components/responses/BadRequestError'
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       403:
 *         $ref: '#/components/responses/ForbiddenError'
 *       404:
 *         description: Merchant or Lender not found
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       500:
 *         $ref: '#/components/responses/ServerError'
 */
router.get('/settlement-overview', getMerchantSettlementOverview);

/**
 * @swagger
 * /api/dashboard/orders-over-time:
 *   get:
 *     summary: Get symmetrically bucketed order trend points and Y-axis scale
 *     tags: [Dashboard]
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
 *         description: Orders over time fetched successfully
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
 *                     points:
 *                       type: array
 *                       items:
 *                         type: object
 *                         properties:
 *                           label:
 *                             type: string
 *                           orders:
 *                             type: integer
 *                           orderValue:
 *                             type: number
 *                           startDate:
 *                             type: string
 *                           endDate:
 *                             type: string
 *                     yAxis:
 *                       type: object
 *                       properties:
 *                         min:
 *                           type: integer
 *                         max:
 *                           type: integer
 *                         interval:
 *                           type: integer
 *                         ticks:
 *                           type: array
 *                           items:
 *                             type: integer
 *                     summary:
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
router.get('/orders-over-time', getOrdersOverTime);

/**
 * @swagger
 * /api/dashboard/top-merchants:
 *   get:
 *     summary: Get top merchants ranked by non-cancelled order sales
 *     tags: [Dashboard]
 *     security:
 *       - cookieAuth: []
 *     parameters:
 *       - $ref: '#/components/parameters/StartDateParam'
 *       - $ref: '#/components/parameters/EndDateParam'
 *       - $ref: '#/components/parameters/StartDateCamelParam'
 *       - $ref: '#/components/parameters/EndDateCamelParam'
 *       - $ref: '#/components/parameters/RangeParam'
 *       - in: query
 *         name: limit
 *         required: false
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 50
 *           default: 5
 *         description: Maximum number of merchants to return
 *     responses:
 *       200:
 *         description: Top merchants by sales fetched successfully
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
 *                     properties:
 *                       merchantId:
 *                         type: string
 *                       name:
 *                         type: string
 *                       city:
 *                         type: string
 *                       businessCategory:
 *                         type: string
 *                       sales:
 *                         type: number
 *                       display:
 *                         type: string
 *                       orderCount:
 *                         type: integer
 *       400:
 *         $ref: '#/components/responses/BadRequestError'
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       403:
 *         $ref: '#/components/responses/ForbiddenError'
 *       500:
 *         $ref: '#/components/responses/ServerError'
 */
router.get('/top-merchants', getTopMerchantsBySales);

/**
 * @swagger
 * /api/dashboard/lender-finance-mix:
 *   get:
 *     summary: Get lender financing share percentages across lender-settled orders
 *     tags: [Dashboard]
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
 *         description: Lender finance mix fetched successfully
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
 *                     totalLendingOrders:
 *                       type: integer
 *                     lenderMix:
 *                       type: array
 *                       items:
 *                         type: object
 *                         properties:
 *                           lenderId:
 *                             type: string
 *                             nullable: true
 *                           lenderCode:
 *                             type: string
 *                             nullable: true
 *                           name:
 *                             type: string
 *                           value:
 *                             type: number
 *                           orderCount:
 *                             type: integer
 *                           financedAmount:
 *                             type: number
 *                           color:
 *                             type: string
 *                     allLenders:
 *                       type: array
 *                       items:
 *                         type: object
 *       400:
 *         $ref: '#/components/responses/BadRequestError'
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       403:
 *         $ref: '#/components/responses/ForbiddenError'
 *       500:
 *         $ref: '#/components/responses/ServerError'
 */
router.get('/lender-finance-mix', getLenderFinanceMix);

/**
 * @swagger
 * /api/dashboard/order-status-distribution:
 *   get:
 *     summary: Get order counts and percentage share grouped by order status
 *     tags: [Dashboard]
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
 *         description: Order status distribution fetched successfully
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
 *                     totalOrders:
 *                       type: integer
 *                     distribution:
 *                       type: array
 *                       items:
 *                         type: object
 *                         properties:
 *                           status:
 *                             type: string
 *                             enum: [DELIVERED, PROCESSING, PLACED, CANCELLED]
 *                           name:
 *                             type: string
 *                           count:
 *                             type: integer
 *                           percentage:
 *                             type: number
 *                           pct:
 *                             type: string
 *                           color:
 *                             type: string
 *       400:
 *         $ref: '#/components/responses/BadRequestError'
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       403:
 *         $ref: '#/components/responses/ForbiddenError'
 *       500:
 *         $ref: '#/components/responses/ServerError'
 */
router.get('/order-status-distribution', getOrderStatusDistribution);

module.exports = router;
