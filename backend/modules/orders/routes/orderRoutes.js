const express = require('express');
const { protect, adminOnly } = require('../../../middlewares/authMiddleware');
const {
    getAllOrders,
    getOrderById,
    updateOrder,
    deleteOrder
} = require('../controllers/orderController');

const router = express.Router();

router.use(protect, adminOnly);

router.get('/', getAllOrders);
router.get('/:id', getOrderById);
router.put('/:id', updateOrder);
router.delete('/:id', deleteOrder);

module.exports = router;
