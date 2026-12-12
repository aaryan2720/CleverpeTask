
const mongoose = require('mongoose');
const Customer = require('../../../models/Customer');

// GET /api/customers/:id
const getCustomerById = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid customer ID'
            });
        }

        const customer = await Customer.findOne({
            _id: id,
            isDeleted: false
        })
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
            message: 'Customer fetched successfully',
            data: customer
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: 'Failed to fetch customer',
            error: error.message
        });
    }
};

module.exports = getCustomerById;
