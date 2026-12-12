const mongoose = require('mongoose');
const Order = require('../../../models/Order');
const Merchant = require('../../../models/Merchant');
const Customer = require('../../../models/Customer');
const Lender = require('../../../models/Lender');
const Item = require('../../../models/Item');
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
                const escapedMerchant = merchant.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
                const matchedMerchants = await Merchant.find({
                    isDeleted: false,
                    businessName: { $regex: `^${escapedMerchant}$`, $options: 'i' }
                }).select('_id');
                match.merchantId = { $in: matchedMerchants.map((m) => m._id) };
            }
        }

        const [docs, merchantNames] = await Promise.all([
            Order.find(match)
                .populate('customerId', 'fullName email phone city address')
                .populate('merchantId', 'businessName ownerName city businessCategory')
                .populate('settlement.lenderId', 'lenderName lenderCode')
                .sort({ orderDate: -1 })
                .lean(),
            Merchant.distinct('businessName', { isDeleted: false })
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

        const completedOrders = orders.filter((o) => o.orderStatus === 'Completed').length;
        const pendingOrders = orders.filter((o) => o.orderStatus === 'Pending').length;
        const totalValue = orders.reduce((sum, o) => sum + (Number(o.orderAmount) || 0), 0);

        return res.status(200).json({
            success: true,
            data: {
                orders: pagedOrders,
                totalCount: totalFiltered,
                merchants: merchantNames.filter(Boolean).sort(),
                metrics: {
                    totalOrders: totalFiltered,
                    completedOrders,
                    pendingOrders,
                    totalValue,
                    completionRate: totalFiltered
                        ? ((completedOrders / totalFiltered) * 100).toFixed(1)
                        : '0.0',
                    pendingRate: totalFiltered
                        ? ((pendingOrders / totalFiltered) * 100).toFixed(1)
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

// GET /api/orders/form-options
const getOrderFormOptions = async (_req, res) => {
    try {
        const [customers, merchants, lenders, items] = await Promise.all([
            Customer.find({ isDeleted: false, status: 'ACTIVE' })
                .select('fullName email phone city')
                .sort({ fullName: 1 })
                .lean(),
            Merchant.find({ isDeleted: false, status: 'ACTIVE' })
                .select('businessName city businessCategory')
                .sort({ businessName: 1 })
                .lean(),
            Lender.find({ isDeleted: false, status: 'ACTIVE' })
                .select('lenderName lenderCode')
                .sort({ lenderName: 1 })
                .lean(),
            Item.find({ isDeleted: false, status: 'ACTIVE' })
                .select('itemName itemCode merchantId price stock')
                .sort({ itemName: 1 })
                .lean()
        ]);

        return res.status(200).json({
            success: true,
            data: {
                customers,
                merchants,
                lenders,
                items: items.map((it) => ({
                    ...it,
                    priceRupees: paiseToRupees(it.price)
                }))
            }
        });
    } catch (error) {
        console.error('Get order form options error:', error);
        return res.status(500).json({
            success: false,
            message: 'Failed to load order form options'
        });
    }
};

// POST /api/orders
const createOrder = async (req, res) => {
    try {
        const {
            customerId,
            merchantId,
            lenderId,
            items,
            schemeName = 'Standard EMI',
            tenureMonths = 6,
            downPayment = 0,
            orderStatus = 'Pending',
            settlementStatus = 'Pending',
            orderDate
        } = req.body;

        if (!mongoose.Types.ObjectId.isValid(customerId) || !mongoose.Types.ObjectId.isValid(merchantId) || !mongoose.Types.ObjectId.isValid(lenderId)) {
            return res.status(400).json({
                success: false,
                message: 'Valid customer, merchant, and lender are required.'
            });
        }

        if (!Array.isArray(items) || items.length === 0) {
            return res.status(400).json({
                success: false,
                message: 'At least one order item is required.'
            });
        }

        const resolvedItems = [];
        for (const rawItem of items) {
            const qty = Math.max(1, parseInt(rawItem.quantity, 10) || 1);
            const unitPricePaise = rupeesToPaise(rawItem.unitPrice);
            if (!unitPricePaise || unitPricePaise < 1) {
                return res.status(400).json({
                    success: false,
                    message: 'Each item must have a valid unit price greater than 0.'
                });
            }

            let resolvedItemId = rawItem.itemId;
            let resolvedItemName = String(rawItem.itemName || '').trim();

            if (resolvedItemId && mongoose.Types.ObjectId.isValid(resolvedItemId)) {
                const dbItem = await Item.findById(resolvedItemId).select('itemName').lean();
                if (!resolvedItemName && dbItem) {
                    resolvedItemName = dbItem.itemName;
                }
            } else {
                if (!resolvedItemName) {
                    return res.status(400).json({
                        success: false,
                        message: 'Item name is required.'
                    });
                }
                const autoCode = `ITM-${Date.now().toString().slice(-6)}-${Math.floor(100 + Math.random() * 900)}`;
                const createdItem = await Item.create({
                    itemCode: autoCode,
                    itemName: resolvedItemName,
                    merchantId,
                    price: unitPricePaise,
                    stock: 100,
                    status: 'ACTIVE',
                    createdBy: req.user?.id || null,
                    updatedBy: req.user?.id || null
                });
                resolvedItemId = createdItem._id;
            }

            resolvedItems.push({
                itemId: resolvedItemId,
                itemName: resolvedItemName,
                quantity: qty,
                unitPrice: unitPricePaise,
                subtotal: unitPricePaise * qty
            });
        }

        const totalQuantity = resolvedItems.reduce((sum, it) => sum + it.quantity, 0);
        const totalAmount = resolvedItems.reduce((sum, it) => sum + it.subtotal, 0);
        const downPaymentPaise = Math.min(totalAmount, rupeesToPaise(downPayment));
        const financedAmount = Math.max(0, totalAmount - downPaymentPaise);
        const months = Math.max(1, parseInt(tenureMonths, 10) || 6);
        const monthlyEmi = Math.round(financedAmount / months);

        let generatedOrderId = `ORD-${Math.floor(100000 + Math.random() * 900000)}`;
        while (await Order.exists({ orderId: generatedOrderId })) {
            generatedOrderId = `ORD-${Math.floor(100000 + Math.random() * 900000)}`;
        }

        const dbOrderStatus = UI_TO_ORDER_STATUS[orderStatus] || 'PLACED';
        const dbSettlementStatus = UI_TO_SETTLEMENT_STATUS[settlementStatus] || 'PENDING';

        const created = await Order.create({
            orderId: generatedOrderId,
            customerId,
            merchantId,
            items: resolvedItems,
            totalQuantity,
            totalAmount,
            emiDetails: {
                schemeName: String(schemeName).trim() || 'Standard EMI',
                tenureMonths: months,
                monthlyEmi,
                downPayment: downPaymentPaise,
                financedAmount
            },
            settlement: {
                lenderId,
                merchantId,
                paymentAmount: totalAmount,
                paymentStatus: dbSettlementStatus,
                settlementDate: dbSettlementStatus === 'PAID' ? new Date() : null,
                deductions: 0
            },
            orderStatus: dbOrderStatus,
            orderDate: orderDate ? new Date(orderDate) : new Date(),
            createdBy: req.user?.id || null,
            updatedBy: req.user?.id || null
        });

        const populated = await Order.findById(created._id)
            .populate('customerId', 'fullName email phone city address')
            .populate('merchantId', 'businessName ownerName city businessCategory')
            .populate('settlement.lenderId', 'lenderName lenderCode')
            .lean();

        return res.status(201).json({
            success: true,
            message: 'Order created successfully',
            data: formatOrderDoc(populated)
        });
    } catch (error) {
        console.error('Create order error:', error);
        return res.status(500).json({
            success: false,
            message: error.message || 'Failed to create order'
        });
    }
};

module.exports = {
    getAllOrders,
    getOrderFormOptions,
    createOrder,
    getOrderById,
    updateOrder,
    deleteOrder
};
