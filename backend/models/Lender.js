
// models/Lender.js

const mongoose = require('mongoose');

// Lender Schema
const lenderSchema = new mongoose.Schema({

    // Lender / financing partner name
    lenderName: {
        type: String,
        required: [true, 'Lender name is required'],
        trim: true,
        minlength: [2, 'Lender name must contain at least 2 characters'],
        maxlength: [100, 'Lender name cannot exceed 100 characters']
    },

    // Unique lender identification code
    lenderCode: {
        type: String,
        required: [true, 'Lender code is required'],
        unique: true,
        uppercase: true,
        trim: true,
        minlength: [2, 'Lender code must contain at least 2 characters'],
        maxlength: [20, 'Lender code cannot exceed 20 characters']
    },

    email: {
        type: String,
        lowercase: true,
        trim: true,
        match: [
            /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
            'Please provide a valid email address'
        ],
        default: null
    },

    phone: {
        type: String,
        trim: true,
        match: [
            /^\+?[1-9]\d{7,14}$/,
            'Please provide a valid phone number'
        ],
        default: null
    },

    // Lender availability
    status: {
        type: String,
        enum: ['ACTIVE', 'INACTIVE'],
        default: 'ACTIVE',
        required: true
    },
     isDeleted: {
        type: Boolean,
        default: false
    },

    // Audit references
    createdBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        default: null
    },

    updatedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        default: null
    }

}, {
    timestamps: true
});

// Indexes

lenderSchema.index({ status: 1 });
lenderSchema.index({ isDeleted: 1, createdAt: -1 });
lenderSchema.index({ isDeleted: 1, status: 1, createdAt: -1 });
// Create Lender Model
const Lender = mongoose.model('Lender', lenderSchema);

module.exports = Lender;
