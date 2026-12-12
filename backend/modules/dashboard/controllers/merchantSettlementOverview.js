const mongoose = require('mongoose');
const Order = require('../../../models/Order');
const Merchant = require('../../../models/Merchant');
const Lender = require('../../../models/Lender');
const { resolveDateRanges } = require('../../orders/utils/dateUtils');

const PENDING_STATUSES = ['PENDING', 'PROCESSING'];

const paiseToRupees = (paise = 0) => Number((paise / 100).toFixed(2));

const sumWhereStatus = (statuses, valueExpr) => ({
    $sum: {
        $cond: [
            Array.isArray(statuses)
                ? { $in: ['$settlement.paymentStatus', statuses] }
                : { $eq: ['$settlement.paymentStatus', statuses] },
            valueExpr,
            0
        ]
    }
});

const buildSettlementGroupFields = () => ({
    totalSettlementsPaise: { $sum: '$effectiveSettlementPaise' },
    completedSettlementsPaise: sumWhereStatus('PAID', '$effectiveSettlementPaise'),
    pendingSettlementsPaise: sumWhereStatus(PENDING_STATUSES, '$effectiveSettlementPaise'),
    failedSettlementsPaise: sumWhereStatus('FAILED', '$effectiveSettlementPaise'),
    totalDeductionsPaise: { $sum: { $ifNull: ['$settlement.deductions', 0] } },
    orderCount: { $sum: 1 }
});

const formatSettlementTotals = (stats = {}) => ({
    totalSettlements: paiseToRupees(stats.totalSettlementsPaise || 0),
    completedSettlements: paiseToRupees(stats.completedSettlementsPaise || 0),
    pendingSettlements: paiseToRupees(stats.pendingSettlementsPaise || 0),
    failedSettlements: paiseToRupees(stats.failedSettlementsPaise || 0)
});

const validateOptionalEntityId = async (Model, id, label) => {
    if (!id) {
        return { objectId: null };
    }

    if (!mongoose.isValidObjectId(id)) {
        return { errorStatus: 400, errorMessage: `Invalid ${label} ID` };
    }

    const exists = await Model.findOne({ _id: id, isDeleted: false }).select('_id').lean();
    if (!exists) {
        return { errorStatus: 404, errorMessage: `${label} not found` };
    }

    return { objectId: new mongoose.Types.ObjectId(id) };
};

/**
 * GET /api/dashboard/settlement-overview
 * Aggregates lender-to-merchant settlement totals and breakdowns over a date range.
 */
const getMerchantSettlementOverview = async (req, res) => {
    try {
        const { startDate, endDate, range, merchantId, lenderId } = req.query;

        const resolvedDates = resolveDateRanges({ startDate, endDate, range });
        if (resolvedDates.error) {
            return res.status(400).json({
                success: false,
                message: resolvedDates.error
            });
        }

        const [merchantValidation, lenderValidation] = await Promise.all([
            validateOptionalEntityId(Merchant, merchantId, 'Merchant'),
            validateOptionalEntityId(Lender, lenderId, 'Lender')
        ]);

        if (merchantValidation.errorStatus) {
            return res.status(merchantValidation.errorStatus).json({
                success: false,
                message: merchantValidation.errorMessage
            });
        }

        if (lenderValidation.errorStatus) {
            return res.status(lenderValidation.errorStatus).json({
                success: false,
                message: lenderValidation.errorMessage
            });
        }

        const { start, end } = resolvedDates;

        const matchStage = {
            orderDate: { $gte: start, $lte: end }
        };

        if (merchantValidation.objectId) {
            matchStage.merchantId = merchantValidation.objectId;
        }
        if (lenderValidation.objectId) {
            matchStage['settlement.lenderId'] = lenderValidation.objectId;
        }

        // Prefer stored settlement.paymentAmount; fall back to financedAmount - deductions.
        const effectivePaymentExpr = {
            $ifNull: [
                '$settlement.paymentAmount',
                {
                    $max: [
                        0,
                        {
                            $subtract: [
                                {
                                    $ifNull: [
                                        '$emiDetails.financedAmount',
                                        {
                                            $subtract: [
                                                '$totalAmount',
                                                { $ifNull: ['$emiDetails.downPayment', 0] }
                                            ]
                                        }
                                    ]
                                },
                                { $ifNull: ['$settlement.deductions', 0] }
                            ]
                        }
                    ]
                }
            ]
        };

        const [result] = await Order.aggregate([
            { $match: matchStage },
            {
                $addFields: {
                    effectiveSettlementPaise: effectivePaymentExpr
                }
            },
            {
                $facet: {
                    overview: [
                        {
                            $group: {
                                _id: null,
                                ...buildSettlementGroupFields(),
                                completedCount: sumWhereStatus('PAID', 1),
                                pendingCount: sumWhereStatus('PENDING', 1),
                                processingCount: sumWhereStatus('PROCESSING', 1),
                                failedCount: sumWhereStatus('FAILED', 1),
                                totalOrderAmountPaise: { $sum: '$totalAmount' },
                                totalDownPaymentPaise: {
                                    $sum: { $ifNull: ['$emiDetails.downPayment', 0] }
                                },
                                totalFinancedAmountPaise: {
                                    $sum: { $ifNull: ['$emiDetails.financedAmount', 0] }
                                }
                            }
                        }
                    ],
                    merchantBreakdown: [
                        {
                            $group: {
                                _id: '$settlement.merchantId',
                                ...buildSettlementGroupFields()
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
                        {
                            $unwind: {
                                path: '$merchant',
                                preserveNullAndEmptyArrays: true
                            }
                        },
                        { $sort: { totalSettlementsPaise: -1 } }
                    ],
                    lenderBreakdown: [
                        {
                            $group: {
                                _id: '$settlement.lenderId',
                                ...buildSettlementGroupFields(),
                                totalFinancedAmountPaise: {
                                    $sum: { $ifNull: ['$emiDetails.financedAmount', 0] }
                                }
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
                        {
                            $unwind: {
                                path: '$lender',
                                preserveNullAndEmptyArrays: true
                            }
                        },
                        { $sort: { totalSettlementsPaise: -1 } }
                    ]
                }
            }
        ]);

        const overviewStats = result?.overview[0] || {};
        const totals = formatSettlementTotals(overviewStats);

        const merchantBreakdown = (result?.merchantBreakdown || []).map((entry) => ({
            merchantId: entry._id,
            businessName: entry.merchant?.businessName || 'Unknown Merchant',
            city: entry.merchant?.city || null,
            status: entry.merchant?.status || null,
            orderCount: entry.orderCount,
            ...formatSettlementTotals(entry),
            totalDeductions: paiseToRupees(entry.totalDeductionsPaise)
        }));

        const lenderBreakdown = (result?.lenderBreakdown || []).map((entry) => ({
            lenderId: entry._id,
            lenderName: entry.lender?.lenderName || 'Unknown Lender',
            lenderCode: entry.lender?.lenderCode || null,
            status: entry.lender?.status || null,
            orderCount: entry.orderCount,
            ...formatSettlementTotals(entry),
            totalFinancedAmount: paiseToRupees(entry.totalFinancedAmountPaise),
            totalDeductions: paiseToRupees(entry.totalDeductionsPaise)
        }));

        return res.status(200).json({
            success: true,
            message: 'Merchant settlement overview fetched successfully',
            data: {
                ...totals,
                counts: {
                    total: overviewStats.orderCount || 0,
                    completed: overviewStats.completedCount || 0,
                    pending: (overviewStats.pendingCount || 0) + (overviewStats.processingCount || 0),
                    processing: overviewStats.processingCount || 0,
                    failed: overviewStats.failedCount || 0
                },
                financialSummary: {
                    totalOrderAmount: paiseToRupees(overviewStats.totalOrderAmountPaise || 0),
                    totalDownPayment: paiseToRupees(overviewStats.totalDownPaymentPaise || 0),
                    totalFinancedAmount: paiseToRupees(overviewStats.totalFinancedAmountPaise || 0),
                    totalDeductions: paiseToRupees(overviewStats.totalDeductionsPaise || 0),
                    netPayableToMerchants: totals.totalSettlements
                },
                merchantBreakdown,
                lenderBreakdown
            }
        });
    } catch (error) {
        console.error('Get merchant settlement overview error:', error);

        return res.status(500).json({
            success: false,
            message: 'Failed to fetch merchant settlement overview'
        });
    }
};

module.exports = {
    getMerchantSettlementOverview
};

