
const Customer = require('../../../models/Customer');
const Order = require('../../../models/Order');
const { resolveDateRanges } = require('../../utils/dateUtils');

// GET /api/customers
const getAllCustomers = async (req, res) => {
    try {
        const {
            search,
            city,
            status,
            dateFrom,
            dateTo,
            sortBy = 'newest',
            page = 1,
            limit = 10
        } = req.query;

        const filter = {
            isDeleted: false
        };

        // Search by name, phone, email or exact MongoDB ID.
        if (search && search.trim()) {
            const searchValue = search.trim();

            const escapedSearch = searchValue.replace(
                /[.*+?^${}()|[\]\\]/g,
                '\\$&'
            );

            const searchConditions = [
                { fullName: { $regex: escapedSearch, $options: 'i' } },
                { phone: { $regex: escapedSearch, $options: 'i' } },
                { email: { $regex: escapedSearch, $options: 'i' } }
            ];

            if (/^[0-9a-fA-F]{24}$/.test(searchValue)) {
                searchConditions.push({ _id: searchValue });
            }

            filter.$or = searchConditions;
        }

        // City filter.
        if (city && city.trim()) {
            const escapedCity = city.trim().replace(
                /[.*+?^${}()|[\]\\]/g,
                '\\$&'
            );

            filter.city = {
                $regex: `^${escapedCity}$`,
                $options: 'i'
            };
        }

        // Status filter.
        if (status) {
            const normalizedStatus = status.toUpperCase();

            if (!['ACTIVE', 'INACTIVE'].includes(normalizedStatus)) {
                return res.status(400).json({
                    success: false,
                    message: 'Status must be ACTIVE or INACTIVE.'
                });
            }

            filter.status = normalizedStatus;
        }

        // Registration date filter.
        // If neither date is supplied, all registration dates are included.
        if (dateFrom || dateTo) {
            const dateResult = resolveDateRanges({
                startDate: dateFrom,
                endDate: dateTo
            });

            if (dateResult.error) {
                return res.status(400).json({
                    success: false,
                    message: dateResult.error
                });
            }

            filter.registrationDate = {
                $gte: dateResult.start,
                $lte: dateResult.end
            };
        }

        // Sorting.
        const sortOptions = {
            newest: { registrationDate: -1, _id: -1 },
            oldest: { registrationDate: 1, _id: 1 },
            name_asc: { fullName: 1 },
            name_desc: { fullName: -1 }
        };

        if (!sortOptions[sortBy]) {
            return res.status(400).json({
                success: false,
                message: 'Invalid sortBy value. Use newest, oldest, name_asc, or name_desc.'
            });
        }

        // Pagination.
        const currentPage = Math.max(1, parseInt(page, 10) || 1);

        const pageLimit = Math.min(
            100,
            Math.max(1, parseInt(limit, 10) || 10)
        );

        const skip = (currentPage - 1) * pageLimit;

        const [customers, totalCustomers] = await Promise.all([
            Customer.find(filter)
                .populate('createdBy', 'name email')
                .populate('updatedBy', 'name email')
                .sort(sortOptions[sortBy])
                .skip(skip)
                .limit(pageLimit)
                .lean(),

            Customer.countDocuments(filter)
        ]);

        const customerIds = customers.map((c) => c._id);
        const orderStats = customerIds.length
            ? await Order.aggregate([
                { $match: { customerId: { $in: customerIds } } },
                {
                    $group: {
                        _id: '$customerId',
                        totalOrders: { $sum: 1 },
                        completedOrders: {
                            $sum: { $cond: [{ $eq: ['$orderStatus', 'DELIVERED'] }, 1, 0] }
                        },
                        pendingOrders: {
                            $sum: { $cond: [{ $in: ['$orderStatus', ['PLACED', 'PROCESSING']] }, 1, 0] }
                        },
                        totalOrderValuePaise: { $sum: '$totalAmount' }
                    }
                }
            ])
            : [];

        const statsByCustomer = new Map(
            orderStats.map((s) => [String(s._id), s])
        );

        const enrichedCustomers = customers.map((c) => {
            const s = statsByCustomer.get(String(c._id));
            return {
                ...c,
                totalOrders: s?.totalOrders || 0,
                completedOrders: s?.completedOrders || 0,
                pendingOrders: s?.pendingOrders || 0,
                totalOrderValue: Math.round((s?.totalOrderValuePaise || 0) / 100)
            };
        });

        return res.status(200).json({
            success: true,
            message: 'Customers fetched successfully.',
            data: enrichedCustomers,
            pagination: {
                currentPage,
                limit: pageLimit,
                totalCustomers,
                totalPages: Math.ceil(totalCustomers / pageLimit)
            }
        });

    } catch (error) {
        console.error('Get all customers error:', error);

        return res.status(500).json({
            success: false,
            message: 'Failed to fetch customers.',
            error: error.message
        });
    }
};

module.exports = getAllCustomers;
