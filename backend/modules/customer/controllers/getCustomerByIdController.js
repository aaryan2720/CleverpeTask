
const mongoose = require('mongoose');
const Customer = require('../../../models/Customer');
const Order = require('../../../models/Order');
const { formatOrderDoc } = require('../../orders/utils/orderMapper');

// GET /api/customers/:id
const getCustomerById = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid customer ID'
            });
        }

        const customer = await Customer.findOne({
            _id: id,
            isDeleted: false
        })
            .populate('createdBy', 'name email')
            .populate('updatedBy', 'name email')
            .lean();

        if (!customer) {
            return res.status(404).json({
                success: false,
                message: 'Customer not found'
            });
        }

        const orders = await Order.find({ customerId: customer._id })
            .populate('customerId', 'fullName email phone city address')
            .populate('merchantId', 'businessName ownerName city businessCategory')
            .populate('settlement.lenderId', 'lenderName lenderCode')
            .sort({ orderDate: -1 })
            .lean();

        const formattedOrders = orders.map(formatOrderDoc);
        const totalOrders = formattedOrders.length;
        const completedOrders = formattedOrders.filter((o) => o.orderStatus === 'Completed').length;
        const pendingOrders = formattedOrders.filter((o) => o.orderStatus === 'Pending' || o.orderStatus === 'Processing').length;
        const totalOrderValue = formattedOrders.reduce((sum, o) => sum + (Number(o.orderAmount) || 0), 0);

        return res.status(200).json({
            success: true,
            message: 'Customer fetched successfully',
            data: {
                ...customer,
                totalOrders,
                completedOrders,
                pendingOrders,
                totalOrderValue,
                orderHistory: formattedOrders
            }
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: 'Failed to fetch customer',
            error: error.message
        });
    }
};

module.exports = getCustomerById;
