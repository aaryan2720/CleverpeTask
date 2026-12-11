
const mongoose = require('mongoose');
const Lender = require('../../../models/Lender');
const Order = require('../../../models/Order');

// Escape special regex characters
const escapeRegex = (value) => {
    return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
};

// 1. Create Lender
const createLender = async (req, res) => {
    try {
        const {
            lenderName,
            lenderCode,
            email,
            phone,
            status
        } = req.body;

        const lender = await Lender.create({
            lenderName,
            lenderCode,
            email: email?.trim() || null,
            phone: phone?.trim() || null,
            status,
            createdBy: req.user.id,
            updatedBy: req.user.id
        });

        return res.status(201).json({
            success: true,
            message: 'Lender created successfully',
            data: lender
        });

    } catch (error) {
        if (error.code === 11000) {
            return res.status(409).json({
                success: false,
                message: 'Lender code already exists'
            });
        }

        if (error.name === 'ValidationError') {
            return res.status(400).json({
                success: false,
                message: error.message
            });
        }

        return res.status(500).json({
            success: false,
            message: 'Failed to create lender',
            error: error.message
        });
    }
};

// 2. Get All Lenders with Pagination, Search and Filters

const getAllLenders = async (req, res) => {
    try {
        let {
            page = 1,
            limit = 10,
            search,
            lender_id,
            status,
            order_association = 'all',
            sort = 'recently_added'
        } = req.query;

        page = Math.max(1, parseInt(page, 10) || 1);
        limit = Math.min(100, Math.max(1, parseInt(limit, 10) || 10));

        // Exclude soft-deleted lenders.
        const filter = {
            isDeleted: false
        };

        // Escape special regex characters.
        const escapeRegex = (value) =>
            value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

        // 1. Search by lender name, code, email or phone.
        if (search && search.trim()) {
            const searchRegex = new RegExp(
                escapeRegex(search.trim()),
                'i'
            );

            filter.$or = [
                { lenderName: searchRegex },
                { lenderCode: searchRegex },
                { email: searchRegex },
                { phone: searchRegex }
            ];
        }

        // 2. Search by lender MongoDB ID (exact or partial).
        if (lender_id && lender_id.trim()) {
            const idRegex = escapeRegex(lender_id.trim());

            filter.$expr = {
                $regexMatch: {
                    input: { $toString: '$_id' },
                    regex: idRegex,
                    options: 'i'
                }
            };
        }

        // 3. Filter by lender status.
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

        // 4. Validate order association filter.
        if (!['all', 'with_orders', 'without_orders'].includes(order_association)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid order_association. Use all, with_orders, or without_orders.'
            });
        }

        // 5. Sorting options.
        const sortOptions = {
            order_value_desc: { totalOrderValue: -1, lenderName: 1 },
            order_value_asc: { totalOrderValue: 1, lenderName: 1 },
            recently_added: { createdAt: -1 },
            oldest_added: { createdAt: 1 },
            name_asc: { lenderName: 1 },
            name_desc: { lenderName: -1 }
        };

        if (!sortOptions[sort]) {
            return res.status(400).json({
                success: false,
                message: 'Invalid sort. Use order_value_desc, order_value_asc, recently_added, oldest_added, name_asc, or name_desc.'
            });
        }

        const skip = (page - 1) * limit;

        // 6. Join associated orders and calculate order count and value.
        const orderLookupStages = [
            {
                $lookup: {
                    from: Order.collection.name,
                    let: { lenderId: '$_id' },
                    pipeline: [
                        {
                            $match: {
                                $expr: {
                                    $eq: [
                                        '$settlement.lenderId',
                                        '$$lenderId'
                                    ]
                                }
                            }
                        },
                        {
                            $project: {
                                totalAmount: 1
                            }
                        }
                    ],
                    as: 'associatedOrders'
                }
            },
            {
                $addFields: {
                    orderCount: { $size: '$associatedOrders' },
                    totalOrderValue: {
                        $sum: '$associatedOrders.totalAmount'
                    }
                }
            },
            {
                $project: {
                    associatedOrders: 0
                }
            }
        ];

        // 7. Filter lenders based on whether they have associated orders.
        const associationFilter = [];

        if (order_association === 'with_orders') {
            associationFilter.push({
                $match: { orderCount: { $gt: 0 } }
            });
        }

        if (order_association === 'without_orders') {
            associationFilter.push({
                $match: { orderCount: 0 }
            });
        }

        // 8. Fetch lenders and total count.
        const basePipeline = [
            { $match: filter },
            ...orderLookupStages,
            ...associationFilter
        ];

        const [lenders, countResult] = await Promise.all([
            Lender.aggregate([
                ...basePipeline,
                { $sort: sortOptions[sort] },
                { $skip: skip },
                { $limit: limit }
            ]),

            Lender.aggregate([
                ...basePipeline,
                { $count: 'totalLenders' }
            ])
        ]);

        // Populate audit fields after aggregation.
        await Lender.populate(lenders, [
            { path: 'createdBy', select: 'name email' },
            { path: 'updatedBy', select: 'name email' }
        ]);

        const totalLenders = countResult[0]?.totalLenders || 0;

        return res.status(200).json({
            success: true,
            message: 'Lenders fetched successfully',
            data: lenders,
            pagination: {
                currentPage: page,
                limit,
                totalLenders,
                totalPages: Math.ceil(totalLenders / limit)
            }
        });

    } catch (error) {
        console.error('Get all lenders error:', error);

        return res.status(500).json({
            success: false,
            message: 'Failed to fetch lenders',
            error: error.message
        });
    }
};


// 3. Get Lender By ID
const getLenderById = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid lender ID'
            });
        }

        const lender = await Lender.findOne({
            _id: id,
            isDeleted: false
        })
            .populate('createdBy', 'name email')
            .populate('updatedBy', 'name email');

        if (!lender) {
            return res.status(404).json({
                success: false,
                message: 'Lender not found'
            });
        }

        return res.status(200).json({
            success: true,
            message: 'Lender fetched successfully',
            data: lender
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: 'Failed to fetch lender',
            error: error.message
        });
    }
};

// 4. Update Lender
const updateLender = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid lender ID'
            });
        }

        const allowedFields = [
            'lenderName',
            'lenderCode',
            'email',
            'phone',
            'status'
        ];

        const updates = {};

        allowedFields.forEach((field) => {
            if (req.body[field] !== undefined) {
                updates[field] = req.body[field];
            }
        });

        if (Object.keys(updates).length === 0) {
            return res.status(400).json({
                success: false,
                message: 'No valid fields provided for update'
            });
        }

        if (updates.lenderCode !== undefined) {
            updates.lenderCode = updates.lenderCode.trim().toUpperCase();
        }

        if (updates.email !== undefined) {
            updates.email = updates.email?.trim().toLowerCase() || null;
        }

        if (updates.phone !== undefined) {
            updates.phone = updates.phone?.trim() || null;
        }

        updates.updatedBy = req.user.id;

        const lender = await Lender.findOneAndUpdate(
            {
                _id: id,
                isDeleted: false
            },
            {
                $set: updates
            },
            {
                new: true,
                runValidators: true
            }
        )
            .populate('createdBy', 'name email')
            .populate('updatedBy', 'name email');

        if (!lender) {
            return res.status(404).json({
                success: false,
                message: 'Lender not found'
            });
        }

        return res.status(200).json({
            success: true,
            message: 'Lender updated successfully',
            data: lender
        });

    } catch (error) {
        if (error.code === 11000) {
            return res.status(409).json({
                success: false,
                message: 'Lender code already exists'
            });
        }

        if (error.name === 'ValidationError') {
            return res.status(400).json({
                success: false,
                message: error.message
            });
        }

        return res.status(500).json({
            success: false,
            message: 'Failed to update lender',
            error: error.message
        });
    }
};

// 5. Soft Delete Lender
const deleteLender = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid lender ID'
            });
        }

        const lender = await Lender.findOneAndUpdate(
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

        if (!lender) {
            return res.status(404).json({
                success: false,
                message: 'Lender not found or already deleted'
            });
        }

        return res.status(200).json({
            success: true,
            message: 'Lender deleted successfully'
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: 'Failed to delete lender',
            error: error.message
        });
    }
};

module.exports = {
    createLender,
    getAllLenders,
    getLenderById,
    updateLender,
    deleteLender
};
