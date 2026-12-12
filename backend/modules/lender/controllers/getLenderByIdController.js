
const mongoose = require('mongoose');
const Lender = require('../../../models/Lender');

// GET /api/lenders/:id
const getLenderById = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid lender ID'
            });
        }

        const lender = await Lender.findOne({
            _id: id,
            isDeleted: false
        })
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
            message: 'Lender fetched successfully',
            data: lender
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: 'Failed to fetch lender',
            error: error.message
        });
    }
};

module.exports = getLenderById;
