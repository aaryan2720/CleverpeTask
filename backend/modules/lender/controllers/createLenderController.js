
const Lender = require('../../../models/Lender');

// POST /api/lenders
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

module.exports = createLender;
