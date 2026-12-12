const Order = require('../../../models/Order');
const Lender = require('../../../models/Lender');
const { resolveDateRanges } = require('../../orders/utils/dateUtils');

const LENDER_COLORS = ['#1E40AF', '#2563EB', '#3B82F6', '#60A5FA', '#93C5FD'];
const MAX_DONUT_SLICES = 5;

const paiseToRupees = (paise = 0) => Number((paise / 100).toFixed(2));

/**
 * Largest-remainder rounding to 1 decimal place so slice percentages sum to exactly 100.
 */
const allocatePercentagesTo100 = (counts, total) => {
    if (total <= 0 || counts.length === 0) {
        return counts.map(() => 0);
    }

    const targetTenths = 1000;
    const rawTenths = counts.map((count) => (count / total) * targetTenths);
    const floored = rawTenths.map((val) => Math.floor(val));
    let remaining = targetTenths - floored.reduce((sum, val) => sum + val, 0);

    const orderByRemainder = rawTenths
        .map((val, index) => ({ index, remainder: val - floored[index] }))
        .sort((a, b) => b.remainder - a.remainder);

    for (let i = 0; i < remaining; i++) {
        floored[orderByRemainder[i % orderByRemainder.length].index] += 1;
    }

    return floored.map((tenths) => Number((tenths / 10).toFixed(1)));
};

/**
 * GET /api/dashboard/lender-finance-mix
 * Computes each lender's percentage share of orders with lender settlement.
 */
const getLenderFinanceMix = async (req, res) => {
    try {
        const { startDate, endDate, range } = req.query;
        const resolved = resolveDateRanges({ startDate, endDate, range });

        if (resolved.error) {
            return res.status(400).json({
                success: false,
                message: resolved.error
            });
        }

        const { start, end } = resolved;

        const aggregated = await Order.aggregate([
            {
                $match: {
                    orderDate: { $gte: start, $lte: end },
                    'settlement.lenderId': { $exists: true, $ne: null }
                }
            },
            {
                $group: {
                    _id: '$settlement.lenderId',
                    orderCount: { $sum: 1 },
                    financedAmountPaise: { $sum: { $ifNull: ['$emiDetails.financedAmount', 0] } }
                }
            },
            {
                $lookup: {
                    from: Lender.collection.name,
                    localField: '_id',
                    foreignField: '_id',
                    as: 'lender'
                }
            },
            { $unwind: '$lender' },
            {
                $match: {
                    'lender.isDeleted': false
                }
            },
            {
                $sort: {
                    orderCount: -1,
                    financedAmountPaise: -1,
                    _id: 1
                }
            },
            {
                $project: {
                    _id: 0,
                    lenderId: '$_id',
                    lenderName: '$lender.lenderName',
                    lenderCode: '$lender.lenderCode',
                    orderCount: 1,
                    financedAmountPaise: 1
                }
            }
        ]);

        const totalLendingOrders = aggregated.reduce((sum, item) => sum + item.orderCount, 0);

        const allLenders = aggregated.map((item) => ({
            lenderId: item.lenderId,
            lenderName: item.lenderName,
            lenderCode: item.lenderCode,
            orderCount: item.orderCount,
            percentage: totalLendingOrders > 0
                ? Number(((item.orderCount / totalLendingOrders) * 100).toFixed(2))
                : 0,
            financedAmount: paiseToRupees(item.financedAmountPaise)
        }));

        // Group beyond top 4 into "Others" when > 5 lenders so the donut chart never overflows.
        let chartBuckets;
        if (aggregated.length <= MAX_DONUT_SLICES) {
            chartBuckets = aggregated.map((item) => ({
                lenderId: item.lenderId,
                lenderCode: item.lenderCode,
                name: item.lenderName,
                orderCount: item.orderCount,
                financedAmountPaise: item.financedAmountPaise
            }));
        } else {
            const topCount = MAX_DONUT_SLICES - 1;
            const top = aggregated.slice(0, topCount);
            const rest = aggregated.slice(topCount);

            chartBuckets = [
                ...top.map((item) => ({
                    lenderId: item.lenderId,
                    lenderCode: item.lenderCode,
                    name: item.lenderName,
                    orderCount: item.orderCount,
                    financedAmountPaise: item.financedAmountPaise
                })),
                {
                    lenderId: null,
                    lenderCode: null,
                    name: 'Others',
                    orderCount: rest.reduce((sum, item) => sum + item.orderCount, 0),
                    financedAmountPaise: rest.reduce((sum, item) => sum + item.financedAmountPaise, 0)
                }
            ];
        }

        const slicePercentages = allocatePercentagesTo100(
            chartBuckets.map((bucket) => bucket.orderCount),
            totalLendingOrders
        );

        const lenderMix = chartBuckets.map((bucket, index) => ({
            lenderId: bucket.lenderId,
            lenderCode: bucket.lenderCode,
            name: bucket.name,
            value: slicePercentages[index],
            orderCount: bucket.orderCount,
            financedAmount: paiseToRupees(bucket.financedAmountPaise),
            color: LENDER_COLORS[index % LENDER_COLORS.length]
        }));

        return res.status(200).json({
            success: true,
            message: 'Lender finance mix fetched successfully',
            data: {
                totalLendingOrders,
                lenderMix,
                allLenders
            }
        });
    } catch (error) {
        console.error('Get lender finance mix error:', error);

        return res.status(500).json({
            success: false,
            message: 'Failed to fetch lender finance mix'
        });
    }
};

module.exports = {
    getLenderFinanceMix,
    allocatePercentagesTo100
};

