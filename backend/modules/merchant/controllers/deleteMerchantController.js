
const Merchant = require('../../../models/Merchant');
const mongoose = require('mongoose');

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

module.exports = deleteMerchant;
