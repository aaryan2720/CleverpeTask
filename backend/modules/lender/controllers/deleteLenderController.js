
const mongoose = require('mongoose');
const Lender = require('../../../models/Lender');

// DELETE /api/lenders/:id
const deleteLender = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid lender ID'
            });
        }

        const lender = await Lender.findOneAndUpdate(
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

        if (!lender) {
            return res.status(404).json({
                success: false,
                message: 'Lender not found or already deleted'
            });
        }

        return res.status(200).json({
            success: true,
            message: 'Lender deleted successfully'
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: 'Failed to delete lender',
            error: error.message
        });
    }
};

module.exports = deleteLender;
