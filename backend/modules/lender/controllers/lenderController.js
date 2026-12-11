
const mongoose = require('mongoose');
const Lender = require('../../../models/Lender');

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
            status
        } = req.query;

        page = Math.max(1, parseInt(page, 10) || 1);
        limit = Math.min(100, Math.max(1, parseInt(limit, 10) || 10));

        const filter = {
            isDeleted: false
        };

        // Search by lender name, code or email
        if (search && search.trim()) {
            const searchRegex = new RegExp(
                escapeRegex(search.trim()),
                'i'
            );

            filter.$or = [
                { lenderName: searchRegex },
                { lenderCode: searchRegex },
                { email: searchRegex }
            ];
        }

        if (status) {
            if (!['ACTIVE', 'INACTIVE'].includes(status.toUpperCase())) {
                return res.status(400).json({
                    success: false,
                    message: 'Invalid lender status'
                });
            }

            filter.status = status.toUpperCase();
        }

        const skip = (page - 1) * limit;

        const [lenders, totalLenders] = await Promise.all([
            Lender.find(filter)
                .populate('createdBy', 'name email')
                .populate('updatedBy', 'name email')
                .sort({ createdAt: -1 })
                .skip(skip)
                .limit(limit)
                .lean(),

            Lender.countDocuments(filter)
        ]);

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
