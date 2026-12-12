const mongoose = require('mongoose');
const Order = require('../../../models/Order');
const Merchant = require('../../../models/Merchant');
const Lender = require('../../../models/Lender');
const { resolveDateRanges } = require('../../utils/dateUtils');
const {
    UI_TO_ORDER_STATUS,
    UI_TO_SETTLEMENT_STATUS,
    paiseToRupees,
    rupeesToPaise,
    formatOrderDoc
} = require('../utils/orderMapper');

const buildOrderIdentifierQuery = (idParam) => {
    const raw = String(idParam || '').trim().replace(/^#/, '');
    if (mongoose.Types.ObjectId.isValid(raw)) {
        return { _id: raw };
    }
    return { orderId: raw.toUpperCase() };
};

// GET /api/orders
const getAllOrders = async (req, res) => {
    try {
        const {
            search = '',
            orderId = '',
            status = '',
            merchant = '',
            startDate,
            endDate,
            start_date,
            end_date,
            range,
            page = 1,
            limit = 50
        } = req.query;

        const pageNum = Math.max(1, parseInt(page, 10) || 1);
        const limitNum = Math.min(200, Math.max(1, parseInt(limit, 10) || 50));

        const match = {};

        // Optional date filtering (only apply if any date param is explicitly passed)
        if (startDate || endDate || start_date || end_date || range) {
            const resolved = resolveDateRanges(req.query);
            if (resolved.error) {
                return res.status(400).json({
                    success: false,
                    message: resolved.error
                });
            }
            match.orderDate = { $gte: resolved.start, $lte: resolved.end };
        }

        if (orderId && orderId.trim()) {
            const cleaned = orderId.trim().replace(/^#/, '');
            match.orderId = { $regex: cleaned, $options: 'i' };
        }

        if (status && status !== 'All Status' && status !== 'All Statuses') {
            const dbStatus = UI_TO_ORDER_STATUS[status];
            if (dbStatus) {
                match.orderStatus = dbStatus;
            }
        }

        if (merchant && merchant !== 'All Merchants') {
            if (mongoose.Types.ObjectId.isValid(merchant)) {
                match.merchantId = new mongoose.Types.ObjectId(merchant);
            } else {
                const matchedMerchants = await Merchant.find({
                    businessName: { $regex: `^${merchant.trim()}$`, $options: 'i' }
                }).select('_id');
                match.merchantId = { $in: matchedMerchants.map((m) => m._id) };
            }
        }

        const [docs, allStats, merchantNames] = await Promise.all([
            Order.find(match)
                .populate('customerId', 'fullName email phone city address')
                .populate('merchantId', 'businessName ownerName city businessCategory')
                .populate('settlement.lenderId', 'lenderName lenderCode')
                .sort({ orderDate: -1 })
                .lean(),
            Order.aggregate([
                {
                    $group: {
                        _id: null,
                        totalOrders: { $sum: 1 },
                        completedOrders: {
                            $sum: { $cond: [{ $eq: ['$orderStatus', 'DELIVERED'] }, 1, 0] }
                        },
                        pendingOrders: {
                            $sum: { $cond: [{ $eq: ['$orderStatus', 'PLACED'] }, 1, 0] }
                        },
                        totalValuePaise: { $sum: '$totalAmount' }
                    }
                }
            ]),
            Merchant.distinct('businessName')
        ]);

        let orders = docs.map(formatOrderDoc);

        if (search && search.trim()) {
            const q = search.trim().toLowerCase();
            orders = orders.filter((o) => {
                const hay = `${o.orderId} ${o.customerName} ${o.merchantName} ${o.lenderName} ${o.productName}`.toLowerCase();
                return hay.includes(q);
            });
        }

        const totalFiltered = orders.length;
        const startIdx = (pageNum - 1) * limitNum;
        const pagedOrders = orders.slice(startIdx, startIdx + limitNum);

        const agg = allStats[0] || {
            totalOrders: 0,
            completedOrders: 0,
            pendingOrders: 0,
            totalValuePaise: 0
        };
        const totalOrders = agg.totalOrders;

        return res.status(200).json({
            success: true,
            data: {
                orders: pagedOrders,
                totalCount: totalFiltered,
                merchants: merchantNames.filter(Boolean).sort(),
                metrics: {
                    totalOrders,
                    completedOrders: agg.completedOrders,
                    pendingOrders: agg.pendingOrders,
                    totalValue: paiseToRupees(agg.totalValuePaise),
                    completionRate: totalOrders
                        ? ((agg.completedOrders / totalOrders) * 100).toFixed(1)
                        : '0.0',
                    pendingRate: totalOrders
                        ? ((agg.pendingOrders / totalOrders) * 100).toFixed(1)
                        : '0.0'
                }
            }
        });
    } catch (error) {
        console.error('Get all orders error:', error);
        return res.status(500).json({
            success: false,
            message: 'Failed to fetch orders'
        });
    }
};

// GET /api/orders/:id
const getOrderById = async (req, res) => {
    try {
        const doc = await Order.findOne(buildOrderIdentifierQuery(req.params.id))
            .populate('customerId', 'fullName email phone city address')
            .populate('merchantId', 'businessName ownerName city businessCategory')
            .populate('settlement.lenderId', 'lenderName lenderCode')
            .lean();

        if (!doc) {
            return res.status(404).json({
                success: false,
                message: 'Order not found'
            });
        }

        return res.status(200).json({
            success: true,
            data: formatOrderDoc(doc)
        });
    } catch (error) {
        console.error('Get order by ID error:', error);
        return res.status(500).json({
            success: false,
            message: 'Failed to fetch order details'
        });
    }
};

// PUT /api/orders/:id
const updateOrder = async (req, res) => {
    try {
        const order = await Order.findOne(buildOrderIdentifierQuery(req.params.id));
        if (!order) {
            return res.status(404).json({
                success: false,
                message: 'Order not found'
            });
        }

        const body = req.body || {};

        if (body.orderStatus && UI_TO_ORDER_STATUS[body.orderStatus]) {
            order.orderStatus = UI_TO_ORDER_STATUS[body.orderStatus];
        }

        if (body.orderDate) {
            const parsed = new Date(body.orderDate);
            if (!Number.isNaN(parsed.getTime())) {
                order.orderDate = parsed;
            }
        }

        // Update product/quantity/unitPrice from EditOrderModal if provided
        if (body.productName !== undefined || body.quantity !== undefined || body.unitPrice !== undefined) {
            const firstItem = order.items[0];
            if (firstItem) {
                if (body.productName) firstItem.itemName = String(body.productName).trim();
                const qty = body.quantity !== undefined
                    ? Math.max(1, parseInt(body.quantity, 10) || 1)
                    : firstItem.quantity;
                const unitPaise = body.unitPrice !== undefined
                    ? Math.max(100, rupeesToPaise(body.unitPrice))
                    : firstItem.unitPrice;
                firstItem.quantity = qty;
                firstItem.unitPrice = unitPaise;
                firstItem.subtotal = qty * unitPaise;

                order.totalQuantity = order.items.reduce((sum, it) => sum + it.quantity, 0);
                order.totalAmount = order.items.reduce((sum, it) => sum + it.subtotal, 0);
            }
        } else if (body.orderAmount !== undefined) {
            order.totalAmount = Math.max(100, rupeesToPaise(body.orderAmount));
        }

        if (body.financingScheme) {
            order.emiDetails.schemeName = String(body.financingScheme).trim();
        }
        if (body.downPayment !== undefined) {
            order.emiDetails.downPayment = rupeesToPaise(body.downPayment);
        }
        if (body.monthlyEmi !== undefined) {
            order.emiDetails.monthlyEmi = Math.max(100, rupeesToPaise(body.monthlyEmi));
        }
        order.emiDetails.financedAmount = Math.max(0, order.totalAmount - order.emiDetails.downPayment);

        if (body.lenderName) {
            const lender = await Lender.findOne({
                lenderName: { $regex: `^${String(body.lenderName).trim()}$`, $options: 'i' }
            });
            if (lender) {
                order.settlement.lenderId = lender._id;
            }
        }

        if (body.settlementAmount !== undefined) {
            order.settlement.paymentAmount = rupeesToPaise(body.settlementAmount);
        }
        if (body.settlementStatus && UI_TO_SETTLEMENT_STATUS[body.settlementStatus]) {
            order.settlement.paymentStatus = UI_TO_SETTLEMENT_STATUS[body.settlementStatus];
        }
        if (body.settlementDate !== undefined) {
            order.settlement.settlementDate = body.settlementDate ? new Date(body.settlementDate) : null;
        }

        order.updatedBy = req.user?.id || null;
        await order.save();

        const populated = await Order.findById(order._id)
            .populate('customerId', 'fullName email phone city address')
            .populate('merchantId', 'businessName ownerName city businessCategory')
            .populate('settlement.lenderId', 'lenderName lenderCode')
            .lean();

        return res.status(200).json({
            success: true,
            message: 'Order updated successfully',
            data: formatOrderDoc(populated)
        });
    } catch (error) {
        console.error('Update order error:', error);
        return res.status(500).json({
            success: false,
            message: 'Failed to update order'
        });
    }
};

// DELETE /api/orders/:id
const deleteOrder = async (req, res) => {
    try {
        const deleted = await Order.findOneAndDelete(buildOrderIdentifierQuery(req.params.id));
        if (!deleted) {
            return res.status(404).json({
                success: false,
                message: 'Order not found'
            });
        }

        return res.status(200).json({
            success: true,
            message: 'Order deleted successfully',
            data: { id: deleted._id, orderId: deleted.orderId }
        });
    } catch (error) {
        console.error('Delete order error:', error);
        return res.status(500).json({
            success: false,
            message: 'Failed to delete order'
        });
    }
};

module.exports = {
    getAllOrders,
    getOrderById,
    updateOrder,
    deleteOrder
};
