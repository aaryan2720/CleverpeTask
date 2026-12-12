
const Merchant = require('../../../models/Merchant');
const mongoose = require('mongoose');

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

module.exports = getMerchantById;
