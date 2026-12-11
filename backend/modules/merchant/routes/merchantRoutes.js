
const express = require('express');

const {
    createMerchant,
    getAllMerchants,
    getMerchantById,
    updateMerchant,
    deleteMerchant
} = require('../controllers/merchantController');

const {
    protect,
    adminOnly
} = require('../../../middlewares/authMiddleware');

const router = express.Router();

// All merchant routes require an authenticated admin
router.use(protect, adminOnly);

router.post('/', createMerchant);
router.get('/', getAllMerchants);
router.get('/:id', getMerchantById);
router.put('/:id', updateMerchant);
router.delete('/:id', deleteMerchant);

module.exports = router;
