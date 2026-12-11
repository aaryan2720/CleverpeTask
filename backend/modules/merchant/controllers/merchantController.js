
const Merchant = require('../../../models/Merchant');
const mongoose = require('mongoose');

// POST /api/merchants
const createMerchant = async (req, res) => {
    try {
        const {
            businessName,
            ownerName,
            email,
            phone,
            businessAddress,
            city,
            businessCategory,
            status
        } = req.body;

        // Check duplicate email
        const existingMerchant = await Merchant.findOne({
            email: email?.trim().toLowerCase()
        });

        if (existingMerchant) {
            return res.status(409).json({
                success: false,
                message: 'Merchant with this email already exists'
            });
        }

        const merchant = await Merchant.create({
            businessName,
            ownerName,
            email,
            phone,
            businessAddress,
            city,
            businessCategory,
            status,
            createdBy: req.user.id,
            updatedBy: req.user.id
        });

        return res.status(201).json({
            success: true,
            message: 'Merchant created successfully',
            data: merchant
        });

    } catch (error) {
        console.error('Create merchant error:', error);

        if (error.name === 'ValidationError') {
            return res.status(400).json({
                success: false,
                message: error.message
            });
        }

        return res.status(500).json({
            success: false,
            message: 'Internal server error'
        });
    }
};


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

        // 4. Optional status filter (retains existing functionality).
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

        // 5. Date filter based on when the merchant was added.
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



// GET /api/merchants/:id
const getMerchantById = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid merchant ID'
            });
        }

        const merchant = await Merchant.findOne({
            _id: id,
            isDeleted: false
        })
            .populate('createdBy', 'name email')
            .populate('updatedBy', 'name email');

        if (!merchant) {
            return res.status(404).json({
                success: false,
                message: 'Merchant not found'
            });
        }

        return res.status(200).json({
            success: true,
            data: merchant
        });

    } catch (error) {
        console.error('Get merchant error:', error);

        return res.status(500).json({
            success: false,
            message: 'Internal server error'
        });
    }
};


// PUT /api/merchants/:id
const updateMerchant = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid merchant ID'
            });
        }

        const allowedFields = [
            'businessName',
            'ownerName',
            'email',
            'phone',
            'businessAddress',
            'city',
            'businessCategory',
            'status'
        ];

        const updates = {};

        for (const field of allowedFields) {
            if (req.body[field] !== undefined) {
                updates[field] = req.body[field];
            }
        }

        if (Object.keys(updates).length === 0) {
            return res.status(400).json({
                success: false,
                message: 'No valid fields provided for update'
            });
        }

        if (updates.email) {
            updates.email = updates.email.trim().toLowerCase();

            const duplicateEmail = await Merchant.findOne({
                email: updates.email,
                _id: { $ne: id }
            });

            if (duplicateEmail) {
                return res.status(409).json({
                    success: false,
                    message: 'Email already belongs to another merchant'
                });
            }
        }

        updates.updatedBy = req.user.id;

        const merchant = await Merchant.findOneAndUpdate(
            {
                _id: id,
                isDeleted: false
            },
            { $set: updates },
            {
                new: true,
                runValidators: true
            }
        );

        if (!merchant) {
            return res.status(404).json({
                success: false,
                message: 'Merchant not found'
            });
        }

        return res.status(200).json({
            success: true,
            message: 'Merchant updated successfully',
            data: merchant
        });

    } catch (error) {
        console.error('Update merchant error:', error);

        if (error.name === 'ValidationError') {
            return res.status(400).json({
                success: false,
                message: error.message
            });
        }

        if (error.code === 11000) {
            return res.status(409).json({
                success: false,
                message: 'Merchant email already exists'
            });
        }

        return res.status(500).json({
            success: false,
            message: 'Internal server error'
        });
    }
};


// DELETE /api/merchants/:id
const deleteMerchant = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid merchant ID'
            });
        }

        const merchant = await Merchant.findOneAndUpdate(
            {
                _id: id,
                isDeleted: false
            },
            {
                $set: {
                    isDeleted: true,
                    updatedBy: req.user.id
                }
            },
            {
                new: true
            }
        );

        if (!merchant) {
            return res.status(404).json({
                success: false,
                message: 'Merchant not found or already deleted'
            });
        }

        return res.status(200).json({
            success: true,
            message: 'Merchant deleted successfully'
        });

    } catch (error) {
        console.error('Delete merchant error:', error);

        return res.status(500).json({
            success: false,
            message: 'Internal server error'
        });
    }
};


module.exports = {
    createMerchant,
    getAllMerchants,
    getMerchantById,
    updateMerchant,
    deleteMerchant
};
