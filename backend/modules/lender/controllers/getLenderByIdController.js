
const mongoose = require('mongoose');
const Lender = require('../../../models/Lender');
const Order = require('../../../models/Order');

// GET /api/lenders/:id
const getLenderById = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid lender ID'
            });
        }

        const lender = await Lender.findOne({
            _id: id,
            isDeleted: false
        })
            .populate('createdBy', 'name email')
            .populate('updatedBy', 'name email')
            .lean();

        if (!lender) {
            return res.status(404).json({
                success: false,
                message: 'Lender not found'
            });
        }

        const statsAgg = await Order.aggregate([
            { $match: { 'settlement.lenderId': lender._id } },
            {
                $group: {
                    _id: null,
                    orderCount: { $sum: 1 },
                    totalOrderValuePaise: { $sum: '$totalAmount' },
                    paidOrders: {
                        $sum: { $cond: [{ $eq: ['$settlement.paymentStatus', 'PAID'] }, 1, 0] }
                    },
                    pendingOrders: {
                        $sum: { $cond: [{ $in: ['$settlement.paymentStatus', ['PENDING', 'PROCESSING']] }, 1, 0] }
                    },
                    failedOrders: {
                        $sum: { $cond: [{ $eq: ['$settlement.paymentStatus', 'FAILED'] }, 1, 0] }
                    }
                }
            }
        ]);

        const stats = statsAgg[0] || {
            orderCount: 0,
            totalOrderValuePaise: 0,
            paidOrders: 0,
            pendingOrders: 0,
            failedOrders: 0
        };

        return res.status(200).json({
            success: true,
            message: 'Lender fetched successfully',
            data: {
                ...lender,
                orderCount: stats.orderCount,
                associatedOrders: stats.orderCount,
                totalOrderValue: Math.round((stats.totalOrderValuePaise || 0) / 100),
                paidOrders: stats.paidOrders,
                pendingOrders: stats.pendingOrders,
                failedOrders: stats.failedOrders
            }
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: 'Failed to fetch lender',
            error: error.message
        });
    }
};

module.exports = getLenderById;
