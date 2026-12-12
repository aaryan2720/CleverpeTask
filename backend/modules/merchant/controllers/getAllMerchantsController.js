
const Merchant = require('../../../models/Merchant');

// GET /api/merchants
const getAllMerchants = async (req, res) => {
    try {
        const {
            search,
            category,
            city,
            dateRange = 'all_time',
            dateFrom,
            dateTo,
            sortBy = 'recently_added',
            status,
            page = 1,
            limit = 10
        } = req.query;

        // Exclude soft-deleted merchants.
        const filter = {
            isDeleted: false
        };

        // Escape special regex characters.
        const escapeRegex = (value) =>
            value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

        // 1. Search by business name, merchant ID, or city.
        if (search && search.trim()) {
            const searchValue = search.trim();
            const escapedSearch = escapeRegex(searchValue);

            const searchConditions = [
                {
                    businessName: {
                        $regex: escapedSearch,
                        $options: 'i'
                    }
                },
                {
                    city: {
                        $regex: escapedSearch,
                        $options: 'i'
                    }
                }
            ];

            // Exact MongoDB ObjectId search.
            if (/^[0-9a-fA-F]{24}$/.test(searchValue)) {
                searchConditions.push({
                    _id: searchValue
                });
            }

            filter.$or = searchConditions;
        }

        // 2. Filter by business category.
        if (category && category.trim()) {
            filter.businessCategory = {
                $regex: `^${escapeRegex(category.trim())}$`,
                $options: 'i'
            };
        }

        // 3. Filter by city.
        if (city && city.trim()) {
            filter.city = {
                $regex: `^${escapeRegex(city.trim())}$`,
                $options: 'i'
            };
        }

        // 4. Filter by status.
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

        // 5. Date filter based on when merchant was added.
        const now = new Date();
        let startDate;
        let endDate;

        switch (dateRange) {
            case 'all_time':
                break;

            case 'today':
                startDate = new Date(Date.UTC(
                    now.getUTCFullYear(),
                    now.getUTCMonth(),
                    now.getUTCDate()
                ));

                endDate = new Date(startDate);
                endDate.setUTCDate(endDate.getUTCDate() + 1);
                break;

            case 'this_week': {
                startDate = new Date(Date.UTC(
                    now.getUTCFullYear(),
                    now.getUTCMonth(),
                    now.getUTCDate()
                ));

                // Week starts on Monday.
                const day = startDate.getUTCDay();
                const daysFromMonday = (day + 6) % 7;

                startDate.setUTCDate(
                    startDate.getUTCDate() - daysFromMonday
                );

                endDate = new Date(startDate);
                endDate.setUTCDate(endDate.getUTCDate() + 7);
                break;
            }

            case 'this_month':
                startDate = new Date(Date.UTC(
                    now.getUTCFullYear(),
                    now.getUTCMonth(),
                    1
                ));

                endDate = new Date(Date.UTC(
                    now.getUTCFullYear(),
                    now.getUTCMonth() + 1,
                    1
                ));
                break;

            case 'custom':
                if (!dateFrom || !dateTo) {
                    return res.status(400).json({
                        success: false,
                        message: 'Both dateFrom and dateTo are required for a custom date range.'
                    });
                }

                startDate = new Date(`${dateFrom}T00:00:00.000Z`);
                endDate = new Date(`${dateTo}T00:00:00.000Z`);

                if (
                    Number.isNaN(startDate.getTime()) ||
                    Number.isNaN(endDate.getTime())
                ) {
                    return res.status(400).json({
                        success: false,
                        message: 'Invalid date. Use YYYY-MM-DD format.'
                    });
                }

                // Include the complete dateTo day.
                endDate.setUTCDate(endDate.getUTCDate() + 1);

                if (startDate >= endDate) {
                    return res.status(400).json({
                        success: false,
                        message: 'dateFrom cannot be later than dateTo.'
                    });
                }
                break;

            default:
                return res.status(400).json({
                    success: false,
                    message: 'Invalid dateRange. Use all_time, today, this_week, this_month, or custom.'
                });
        }

        if (startDate && endDate) {
            filter.createdAt = {
                $gte: startDate,
                $lt: endDate
            };
        }

        // 6. Dynamic sorting.
        const sortOptions = {
            recently_added: { createdAt: -1 },
            oldest_added: { createdAt: 1 },
            name_asc: { businessName: 1 },
            name_desc: { businessName: -1 }
        };

        if (!sortOptions[sortBy]) {
            return res.status(400).json({
                success: false,
                message: 'Invalid sortBy. Use recently_added, oldest_added, name_asc, or name_desc.'
            });
        }

        // 7. Pagination.
        const currentPage = Math.max(1, parseInt(page, 10) || 1);

        const pageLimit = Math.min(
            100,
            Math.max(1, parseInt(limit, 10) || 10)
        );

        const skip = (currentPage - 1) * pageLimit;

        // 8. Fetch merchants, count, and dropdown options.
        const [
            merchants,
            totalMerchants,
            categories,
            cities
        ] = await Promise.all([
            Merchant.find(filter)
                .populate('createdBy', 'name email')
                .populate('updatedBy', 'name email')
                .sort(sortOptions[sortBy])
                .skip(skip)
                .limit(pageLimit),

            Merchant.countDocuments(filter),

            Merchant.distinct('businessCategory', {
                isDeleted: false
            }),

            Merchant.distinct('city', {
                isDeleted: false
            })
        ]);

        const totalPages = Math.ceil(totalMerchants / pageLimit);

        return res.status(200).json({
            success: true,
            message: 'Merchants fetched successfully.',
            data: merchants,
            pagination: {
                totalMerchants,
                currentPage,
                totalPages,
                limit: pageLimit,
                hasNextPage: currentPage < totalPages,
                hasPrevPage: currentPage > 1
            },
            filterOptions: {
                categories: categories.filter(Boolean).sort(),
                cities: cities.filter(Boolean).sort()
            }
        });

    } catch (error) {
        console.error('Get all merchants error:', error);

        return res.status(500).json({
            success: false,
            message: 'Failed to fetch merchants.',
            error: error.message
        });
    }
};

module.exports = getAllMerchants;
