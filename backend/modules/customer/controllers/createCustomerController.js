
const Customer = require('../../../models/Customer');

// POST /api/customers
const createCustomer = async (req, res) => {
    try {
        const {
            fullName,
            email,
            phone,
            city,
            address,
            status,
            registrationDate
        } = req.body;

        const normalizedPhone = phone ? String(phone).replace(/[\s()-]/g, '').trim() : '';

        const customer = await Customer.create({
            fullName,
            email,
            phone: normalizedPhone,
            city,
            address,
            status,
            registrationDate,
            createdBy: req.user.id,
            updatedBy: req.user.id
        });

        return res.status(201).json({
            success: true,
            message: 'Customer created successfully',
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
            message: 'Failed to create customer',
            error: error.message
        });
    }
};

module.exports = createCustomer;
