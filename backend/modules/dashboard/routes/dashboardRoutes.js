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

router.get('/kpi-metrics', getKpiMetrics);
router.get('/settlement-overview', getMerchantSettlementOverview);
router.get('/orders-over-time', getOrdersOverTime);
router.get('/top-merchants', getTopMerchantsBySales);
router.get('/lender-finance-mix', getLenderFinanceMix);
router.get('/order-status-distribution', getOrderStatusDistribution);

module.exports = router;
