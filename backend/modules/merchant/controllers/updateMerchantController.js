
const Merchant = require('../../../models/Merchant');
const mongoose = require('mongoose');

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

        if (updates.phone !== undefined) {
            updates.phone = String(updates.phone).replace(/[\s()-]/g, '').trim();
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

module.exports = updateMerchant;
