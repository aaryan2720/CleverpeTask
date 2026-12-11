
const express = require('express');

const {
    createCustomer,
    getAllCustomers,
    getCustomerById,
    updateCustomer,
    deleteCustomer,
    getCustomerOrders
} = require('../controllers/customerController');

const {
    protect,
    adminOnly
} = require('../../../middlewares/authMiddleware');

const router = express.Router();

// All customer routes require Admin authentication
router.use(protect, adminOnly);

router.post('/', createCustomer);

router.get('/', getAllCustomers);

// Keep this specific route before the generic /:id route
router.get('/:id/orders', getCustomerOrders);

router.get('/:id', getCustomerById);

router.put('/:id', updateCustomer);

router.delete('/:id', deleteCustomer);

module.exports = router;
