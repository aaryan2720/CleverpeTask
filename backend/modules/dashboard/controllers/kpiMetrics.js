const Order = require('../../../models/Order');
const Merchant = require('../../../models/Merchant');
const Customer = require('../../../models/Customer');
const { resolveDateRanges } = require('../../orders/utils/dateUtils');

const calculateChangePercent = (current, previous) => {
    if (previous === 0) {
        return current === 0 ? 0 : 100;
    }

    const percent = ((current - previous) / previous) * 100;
    return Number(percent.toFixed(2));
};

// Order.totalAmount is stored in integer paise; convert to INR rupees for dashboard display.
const paiseToRupees = (paise) => Number((paise / 100).toFixed(2));

/**
 * GET /api/dashboard/kpi-metrics
 * Returns dashboard KPI counts/totals and signed percentage changes vs previous period.
 */
const getKpiMetrics = async (req, res) => {
    try {
        const { startDate, endDate, range } = req.query;
        const resolved = resolveDateRanges({ startDate, endDate, range });

        if (resolved.error) {
            return res.status(400).json({
                success: false,
                message: resolved.error
            });
        }

        const { start, end, prevStart, prevEnd } = resolved;

        const [
            orderAggregation,
            currentMerchants,
            previousMerchants,
            currentCustomers,
            previousCustomers
        ] = await Promise.all([
            Order.aggregate([
                {
                    $match: {
                        orderDate: { $gte: prevStart, $lte: end }
                    }
                },
                {
                    $facet: {
                        current: [
                            { $match: { orderDate: { $gte: start, $lte: end } } },
                            {
                                $group: {
                                    _id: null,
                                    totalOrders: { $sum: 1 },
                                    totalOrderValuePaise: { $sum: '$totalAmount' }
                                }
                            }
                        ],
                        previous: [
                            { $match: { orderDate: { $gte: prevStart, $lte: prevEnd } } },
                            {
                                $group: {
                                    _id: null,
                                    totalOrders: { $sum: 1 },
                                    totalOrderValuePaise: { $sum: '$totalAmount' }
                                }
                            }
                        ]
                    }
                }
            ]),
            Merchant.countDocuments({ isDeleted: false, createdAt: { $lte: end } }),
            Merchant.countDocuments({ isDeleted: false, createdAt: { $lte: prevEnd } }),
            Customer.countDocuments({ isDeleted: false, createdAt: { $lte: end } }),
            Customer.countDocuments({ isDeleted: false, createdAt: { $lte: prevEnd } })
        ]);

        const currentOrderStats = orderAggregation[0]?.current[0] || {
            totalOrders: 0,
            totalOrderValuePaise: 0
        };
        const previousOrderStats = orderAggregation[0]?.previous[0] || {
            totalOrders: 0,
            totalOrderValuePaise: 0
        };

        const totalOrders = currentOrderStats.totalOrders;
        const totalOrderValue = paiseToRupees(currentOrderStats.totalOrderValuePaise);
        const previousOrderValue = paiseToRupees(previousOrderStats.totalOrderValuePaise);

        return res.status(200).json({
            success: true,
            message: 'Dashboard KPI metrics fetched successfully',
            data: {
                totalOrders,
                totalOrderChange: calculateChangePercent(
                    totalOrders,
                    previousOrderStats.totalOrders
                ),
                totalOrderValue,
                totalOrderValueChange: calculateChangePercent(
                    totalOrderValue,
                    previousOrderValue
                ),
                totalMerchant: currentMerchants,
                totalMerchantChange: calculateChangePercent(
                    currentMerchants,
                    previousMerchants
                ),
                totalCustomer: currentCustomers,
                totalCustomerChange: calculateChangePercent(
                    currentCustomers,
                    previousCustomers
                )
            }
        });
    } catch (error) {
        console.error('Get KPI metrics error:', error);

        return res.status(500).json({
            success: false,
            message: 'Failed to fetch dashboard KPI metrics'
        });
    }
};

module.exports = {
    getKpiMetrics,
    calculateChangePercent
};
