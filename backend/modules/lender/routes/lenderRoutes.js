
const express = require('express');

const {
    createLender,
    getAllLenders,
    getLenderById,
    updateLender,
    deleteLender
} = require('../controllers/lenderController');

const {
    protect,
    adminOnly
} = require('../../../middlewares/authMiddleware');

const router = express.Router();

// All lender routes require Admin authentication
router.use(protect, adminOnly);

router.post('/', createLender);

router.get('/', getAllLenders);

router.get('/:id', getLenderById);

router.put('/:id', updateLender);

router.delete('/:id', deleteLender);

module.exports = router;
