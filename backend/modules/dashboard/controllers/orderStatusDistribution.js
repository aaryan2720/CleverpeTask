const Order = require('../../../models/Order');
const { resolveDateRanges } = require('../../orders/utils/dateUtils');

const STATUS_DISPLAY_CONFIG = [
    { status: 'DELIVERED', name: 'Completed', color: '#15803D' },
    { status: 'PROCESSING', name: 'Processing', color: '#1D4ED8' },
    { status: 'PLACED', name: 'Pending', color: '#B45309' },
    { status: 'CANCELLED', name: 'Cancelled', color: '#B91C1C' }
];

/**
 * GET /api/dashboard/order-status-distribution
 * Returns order counts and percentage share grouped by Order.orderStatus.
 */
const getOrderStatusDistribution = async (req, res) => {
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
                    orderDate: { $gte: start, $lte: end }
                }
            },
            {
                $group: {
                    _id: '$orderStatus',
                    count: { $sum: 1 }
                }
            }
        ]);

        const countsByStatus = new Map(
            aggregated.map((entry) => [entry._id, entry.count])
        );

        const totalOrders = aggregated.reduce((sum, entry) => sum + entry.count, 0);

        const distribution = STATUS_DISPLAY_CONFIG.map(({ status, name, color }) => {
            const count = countsByStatus.get(status) || 0;
            const percentage = totalOrders > 0
                ? Number(((count / totalOrders) * 100).toFixed(1))
                : 0;

            return {
                status,
                name,
                count,
                percentage,
                pct: `${percentage.toFixed(1)}%`,
                color
            };
        });

        return res.status(200).json({
            success: true,
            message: 'Order status distribution fetched successfully',
            data: {
                totalOrders,
                distribution
            }
        });
    } catch (error) {
        console.error('Get order status distribution error:', error);

        return res.status(500).json({
            success: false,
            message: 'Failed to fetch order status distribution'
        });
    }
};

module.exports = {
    getOrderStatusDistribution
};

