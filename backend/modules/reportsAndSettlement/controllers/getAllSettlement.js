const { resolveDateRanges } = require('../../orders/utils/dateUtils');
const {
    Order,
    normalizeSettlementStatus,
    buildSettlementPipeline,
    formatSettlementRecord
} = require('../utils/settlementQuery');

const SORT_FIELD_MAP = {
    orderDate: 'orderDate',
    status: 'settlement.paymentStatus',
    settlementStatus: 'settlement.paymentStatus',
    paymentStatus: 'settlement.paymentStatus',
    orderAmount: 'totalAmount',
    settlementAmount: 'settlement.paymentAmount',
    settlementDate: 'settlement.settlementDate',
    orderId: 'orderId'
};

/**
 * GET /api/reports/settlements
 * Paginated settlement records supporting date filtering, search, status filtering, and sorting.
 */
const getAllSettlement = async (req, res) => {
    try {
        const resolvedDates = resolveDateRanges(req.query);
        if (resolvedDates.error) {
            return res.status(400).json({
                success: false,
                message: resolvedDates.error
            });
        }

        const statusFilter = req.query.status ?? req.query.settlementStatus;
        const normalizedStatus = normalizeSettlementStatus(statusFilter);
        if (normalizedStatus.error) {
            return res.status(400).json({
                success: false,
                message: normalizedStatus.error
            });
        }

        const page = Math.max(1, parseInt(req.query.page, 10) || 1);
        const limit = Math.min(100, Math.max(1, parseInt(req.query.limit, 10) || 10));
        const skip = (page - 1) * limit;

        const requestedSortBy = req.query.sortBy || 'orderDate';
        const sortField = SORT_FIELD_MAP[requestedSortBy];
        if (!sortField) {
            return res.status(400).json({
                success: false,
                message: `Invalid sortBy field. Allowed: ${Object.keys(SORT_FIELD_MAP).join(', ')}`
            });
        }

        const sortOrderRaw = String(req.query.sortOrder || 'desc').toLowerCase();
        if (!['asc', 'desc'].includes(sortOrderRaw)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid sortOrder. Allowed values: asc, desc'
            });
        }
        const sortDirection = sortOrderRaw === 'asc' ? 1 : -1;

        const { start, end } = resolvedDates;
        const basePipeline = buildSettlementPipeline({
            start,
            end,
            status: normalizedStatus.status,
            search: req.query.search
        });

        const sortStage = { [sortField]: sortDirection };
        if (sortField !== 'orderDate') {
            sortStage.orderDate = -1;
        }
        sortStage._id = -1;

        const [aggregated] = await Order.aggregate([
            ...basePipeline,
            {
                $facet: {
                    records: [
                        { $sort: sortStage },
                        { $skip: skip },
                        { $limit: limit }
                    ],
                    totalCount: [{ $count: 'count' }]
                }
            }
        ]);

        const rawRecords = aggregated?.records || [];
        const totalRecords = aggregated?.totalCount[0]?.count || 0;
        const totalPages = Math.ceil(totalRecords / limit);

        return res.status(200).json({
            success: true,
            message: 'Settlement records fetched successfully',
            data: rawRecords.map(formatSettlementRecord),
            pagination: {
                currentPage: page,
                limit,
                totalRecords,
                totalPages,
                hasNextPage: page < totalPages,
                hasPrevPage: page > 1
            }
        });
    } catch (error) {
        console.error('Get all settlements error:', error);

        return res.status(500).json({
            success: false,
            message: 'Failed to fetch settlement records'
        });
    }
};

module.exports = {
    getAllSettlement,
    SORT_FIELD_MAP
};

