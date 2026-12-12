
const mongoose = require('mongoose');
const Customer = require('../../../models/Customer');
const Order = require('../../../models/Order');

// GET /api/customers/:id/orders
const getCustomerOrders = async (req, res) => {
    try {
        const { id } = req.params;
        let { page = 1, limit = 10 } = req.query;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid customer ID'
            });
        }

        page = Math.max(1, parseInt(page, 10) || 1);
        limit = Math.min(100, Math.max(1, parseInt(limit, 10) || 10));

        const customer = await Customer.findOne({
            _id: id,
            isDeleted: false
        }).select('_id fullName email phone');

        if (!customer) {
            return res.status(404).json({
                success: false,
                message: 'Customer not found'
            });
        }

        const filter = { customerId: id };
        const skip = (page - 1) * limit;

        const [orders, totalOrders] = await Promise.all([
            Order.find(filter)
                .populate('merchantId', 'businessName city')
                .populate('settlement.lenderId', 'lenderName lenderCode')
                .sort({ orderDate: -1 })
                .skip(skip)
                .limit(limit)
                .lean(),

            Order.countDocuments(filter)
        ]);

        return res.status(200).json({
            success: true,
            message: 'Customer order history fetched successfully',
            customer,
            data: orders,
            pagination: {
                currentPage: page,
                limit,
                totalOrders,
                totalPages: Math.ceil(totalOrders / limit)
            }
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: 'Failed to fetch customer order history',
            error: error.message
        });
    }
};

module.exports = getCustomerOrders;
