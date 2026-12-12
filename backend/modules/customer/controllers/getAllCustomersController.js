
const Customer = require('../../../models/Customer');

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
        if (dateFrom || dateTo) {
            const registrationDateFilter = {};

            if (dateFrom) {
                const fromDate = new Date(`${dateFrom}T00:00:00.000Z`);

                if (Number.isNaN(fromDate.getTime())) {
                    return res.status(400).json({
                        success: false,
                        message: 'Invalid dateFrom value. Use YYYY-MM-DD.'
                    });
                }

                registrationDateFilter.$gte = fromDate;
            }

            if (dateTo) {
                const toDate = new Date(`${dateTo}T00:00:00.000Z`);

                if (Number.isNaN(toDate.getTime())) {
                    return res.status(400).json({
                        success: false,
                        message: 'Invalid dateTo value. Use YYYY-MM-DD.'
                    });
                }

                toDate.setUTCDate(toDate.getUTCDate() + 1);
                registrationDateFilter.$lt = toDate;
            }

            if (
                registrationDateFilter.$gte &&
                registrationDateFilter.$lt &&
                registrationDateFilter.$gte >= registrationDateFilter.$lt
            ) {
                return res.status(400).json({
                    success: false,
                    message: 'dateFrom cannot be later than dateTo.'
                });
            }

            filter.registrationDate = registrationDateFilter;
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
                .limit(pageLimit),

            Customer.countDocuments(filter)
        ]);

        return res.status(200).json({
            success: true,
            message: 'Customers fetched successfully.',
            data: customers,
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
