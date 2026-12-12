const { resolveDateRanges } = require('../../orders/utils/dateUtils');
const { Order, paiseToRupees } = require('../utils/settlementQuery');

const sumWhereStatus = (statuses, fieldExpr) => ({
    $sum: {
        $cond: [
            Array.isArray(statuses)
                ? { $in: ['$settlement.paymentStatus', statuses] }
                : { $eq: ['$settlement.paymentStatus', statuses] },
            fieldExpr,
            0
        ]
    }
});

/**
 * GET /api/reports/overview
 * Returns settlement calculation summary metrics for the selected date range.
 */
const getSettlementCalculationOverview = async (req, res) => {
    try {
        const resolvedDates = resolveDateRanges(req.query);
        if (resolvedDates.error) {
            return res.status(400).json({
                success: false,
                message: resolvedDates.error
            });
        }

        const { start, end } = resolvedDates;

        const [summary] = await Order.aggregate([
            {
                $match: {
                    orderDate: { $gte: start, $lte: end }
                }
            },
            {
                $group: {
                    _id: null,
                    totalOrderAmountPaise: { $sum: '$totalAmount' },
                    processingFeePaise: { $sum: { $ifNull: ['$settlement.deductions', 0] } },
                    merchantSettlementAmountPaise: sumWhereStatus('PAID', '$settlement.paymentAmount'),
                    pendingSettlementAmountPaise: sumWhereStatus(
                        ['PENDING', 'PROCESSING'],
                        '$settlement.paymentAmount'
                    ),
                    failedSettlementAmountPaise: sumWhereStatus('FAILED', '$settlement.paymentAmount'),
                    totalDownPaymentPaise: { $sum: { $ifNull: ['$emiDetails.downPayment', 0] } },
                    totalFinancedAmountPaise: { $sum: { $ifNull: ['$emiDetails.financedAmount', 0] } },
                    totalCount: { $sum: 1 },
                    completedCount: sumWhereStatus('PAID', 1),
                    pendingCount: sumWhereStatus('PENDING', 1),
                    processingCount: sumWhereStatus('PROCESSING', 1),
                    failedCount: sumWhereStatus('FAILED', 1)
                }
            }
        ]);

        const stats = summary || {};

        return res.status(200).json({
            success: true,
            message: 'Settlement calculation overview fetched successfully',
            data: {
                totalOrderAmount: paiseToRupees(stats.totalOrderAmountPaise || 0),
                processingFee: paiseToRupees(stats.processingFeePaise || 0),
                merchantSettlementAmount: paiseToRupees(stats.merchantSettlementAmountPaise || 0),
                pendingSettlementAmount: paiseToRupees(stats.pendingSettlementAmountPaise || 0),
                failedSettlementAmount: paiseToRupees(stats.failedSettlementAmountPaise || 0),
                totalDownPayment: paiseToRupees(stats.totalDownPaymentPaise || 0),
                totalFinancedAmount: paiseToRupees(stats.totalFinancedAmountPaise || 0),
                counts: {
                    total: stats.totalCount || 0,
                    completed: stats.completedCount || 0,
                    pending: (stats.pendingCount || 0) + (stats.processingCount || 0),
                    processing: stats.processingCount || 0,
                    failed: stats.failedCount || 0
                }
            }
        });
    } catch (error) {
        console.error('Get settlement calculation overview error:', error);

        return res.status(500).json({
            success: false,
            message: 'Failed to fetch settlement calculation overview'
        });
    }
};

module.exports = {
    getSettlementCalculationOverview
};

