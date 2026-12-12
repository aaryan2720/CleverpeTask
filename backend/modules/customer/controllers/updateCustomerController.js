
const mongoose = require('mongoose');
const Customer = require('../../../models/Customer');

// PUT /api/customers/:id
const updateCustomer = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid customer ID'
            });
        }

        const allowedFields = [
            'fullName',
            'email',
            'phone',
            'city',
            'address',
            'status',
            'registrationDate'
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

        if (updates.email !== undefined) {
            updates.email = updates.email.trim().toLowerCase();
        }

        if (updates.phone !== undefined) {
            updates.phone = String(updates.phone).replace(/[\s()-]/g, '').trim();
        }

        updates.updatedBy = req.user.id;

        const customer = await Customer.findOneAndUpdate(
            {
                _id: id,
                isDeleted: false
            },
            { $set: updates },
            {
                new: true,
                runValidators: true
            }
        )
            .populate('createdBy', 'name email')
            .populate('updatedBy', 'name email');

        if (!customer) {
            return res.status(404).json({
                success: false,
                message: 'Customer not found'
            });
        }

        return res.status(200).json({
            success: true,
            message: 'Customer updated successfully',
            data: customer
        });

    } catch (error) {
        if (error.name === 'ValidationError') {
            return res.status(400).json({
                success: false,
                message: error.message
            });
        }

        return res.status(500).json({
            success: false,
            message: 'Failed to update customer',
            error: error.message
        });
    }
};

module.exports = updateCustomer;
