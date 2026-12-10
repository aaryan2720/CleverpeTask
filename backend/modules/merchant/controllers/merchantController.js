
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
        const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
        const limit = Math.min(
            Math.max(parseInt(req.query.limit, 10) || 10, 1),
            100
        );

        const skip = (page - 1) * limit;

        const { search, status, city } = req.query;

        const filter = {
            isDeleted: false
        };

        if (search?.trim()) {
            const searchRegex = new RegExp(
                search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'),
                'i'
            );

            filter.$or = [
                { businessName: searchRegex },
                { ownerName: searchRegex },
                { email: searchRegex },
                { city: searchRegex }
            ];
        }

        if (status) {
            if (!['ACTIVE', 'INACTIVE'].includes(status.toUpperCase())) {
                return res.status(400).json({
                    success: false,
                    message: 'Invalid merchant status'
                });
            }

            filter.status = status.toUpperCase();
        }

        if (city?.trim()) {
            filter.city = new RegExp(
                city.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'),
                'i'
            );
        }

        const [merchants, totalMerchants] = await Promise.all([
            Merchant.find(filter)
                .sort({ createdAt: -1 })
                .skip(skip)
                .limit(limit)
                .populate('createdBy', 'name email')
                .populate('updatedBy', 'name email'),

            Merchant.countDocuments(filter)
        ]);

        return res.status(200).json({
            success: true,
            message: 'Merchants fetched successfully',
            data: merchants,
            pagination: {
                totalMerchants,
                currentPage: page,
                totalPages: Math.ceil(totalMerchants / limit),
                limit,
                hasNextPage: page < Math.ceil(totalMerchants / limit),
                hasPrevPage: page > 1
            }
        });

    } catch (error) {
        console.error('Get merchants error:', error);

        return res.status(500).json({
            success: false,
            message: 'Internal server error'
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
