const Order = require('../../../models/Order');
const Merchant = require('../../../models/Merchant');
const { resolveDateRanges } = require('../../orders/utils/dateUtils');

const DEFAULT_LIMIT = 5;
const MAX_LIMIT = 50;

const paiseToRupees = (paise = 0) => Number((paise / 100).toFixed(2));

const formatINRCompact = (rupees = 0) => {
    if (rupees >= 10000000) {
        return `₹${(rupees / 10000000).toFixed(2).replace(/\.?0+$/, '')}Cr`;
    }
    if (rupees >= 100000) {
        return `₹${(rupees / 100000).toFixed(2).replace(/\.?0+$/, '')}L`;
    }
    if (rupees >= 1000) {
        return `₹${(rupees / 1000).toFixed(1).replace(/\.0$/, '')}K`;
    }
    return `₹${rupees.toLocaleString('en-IN')}`;
};

/**
 * GET /api/dashboard/top-merchants
 * Aggregates non-cancelled order sales by merchantId within the selected date range.
 */
const getTopMerchantsBySales = async (req, res) => {
    try {
        const { startDate, endDate, range } = req.query;
        const resolved = resolveDateRanges({ startDate, endDate, range });

        if (resolved.error) {
            return res.status(400).json({
                success: false,
                message: resolved.error
            });
        }

        const parsedLimit = parseInt(req.query.limit, 10);
        const limit = Number.isNaN(parsedLimit)
            ? DEFAULT_LIMIT
            : Math.min(MAX_LIMIT, Math.max(1, parsedLimit));

        const { start, end } = resolved;

        const aggregated = await Order.aggregate([
            {
                $match: {
                    orderDate: { $gte: start, $lte: end },
                    orderStatus: { $ne: 'CANCELLED' }
                }
            },
            {
                $group: {
                    _id: '$merchantId',
                    totalSalesPaise: { $sum: '$totalAmount' },
                    orderCount: { $sum: 1 }
                }
            },
            {
                $lookup: {
                    from: Merchant.collection.name,
                    localField: '_id',
                    foreignField: '_id',
                    as: 'merchant'
                }
            },
            { $unwind: '$merchant' },
            {
                $match: {
                    'merchant.isDeleted': false
                }
            },
            {
                $sort: {
                    totalSalesPaise: -1,
                    orderCount: -1,
                    _id: 1
                }
            },
            { $limit: limit },
            {
                $project: {
                    _id: 0,
                    merchantId: '$_id',
                    name: '$merchant.businessName',
                    city: '$merchant.city',
                    businessCategory: '$merchant.businessCategory',
                    totalSalesPaise: 1,
                    orderCount: 1
                }
            }
        ]);

        const data = aggregated.map((entry) => {
            const sales = paiseToRupees(entry.totalSalesPaise);
            return {
                merchantId: entry.merchantId,
                name: entry.name,
                city: entry.city,
                businessCategory: entry.businessCategory,
                sales,
                display: formatINRCompact(sales),
                orderCount: entry.orderCount
            };
        });

        return res.status(200).json({
            success: true,
            message: 'Top merchants by sales fetched successfully',
            data
        });
    } catch (error) {
        console.error('Get top merchants by sales error:', error);

        return res.status(500).json({
            success: false,
            message: 'Failed to fetch top merchants by sales'
        });
    }
};

module.exports = {
    getTopMerchantsBySales,
    formatINRCompact
};

