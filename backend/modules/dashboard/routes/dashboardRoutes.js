const express = require('express');

const { getKpiMetrics } = require('../controllers/kpiMetrics');
const { getMerchantSettlementOverview } = require('../controllers/merchantSettlementOverview');
const {
    protect,
    adminOnly
} = require('../../../middlewares/authMiddleware');

const router = express.Router();

// All dashboard routes require Admin authentication
router.use(protect, adminOnly);

router.get('/kpi-metrics', getKpiMetrics);
router.get('/settlement-overview', getMerchantSettlementOverview);

module.exports = router;
