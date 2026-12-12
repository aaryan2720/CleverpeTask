
const Merchant = require('../../../models/Merchant');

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

        const normalizedPhone = phone ? String(phone).replace(/[\s()-]/g, '').trim() : '';

        const merchant = await Merchant.create({
            businessName,
            ownerName,
            email,
            phone: normalizedPhone,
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

module.exports = createMerchant;
