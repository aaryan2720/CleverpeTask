
const mongoose = require('mongoose');
const Lender = require('../../../models/Lender');

// PUT /api/lenders/:id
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

module.exports = updateLender;
