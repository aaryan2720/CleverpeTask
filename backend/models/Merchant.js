
const mongoose = require('mongoose');

// Merchant Schema
const merchantSchema = new mongoose.Schema({

    // Business details
    businessName: {
        type: String,
        required: [true, 'Business name is required'],
        trim: true,
        minlength: [2, 'Business name must contain at least 2 characters'],
        maxlength: [100, 'Business name cannot exceed 100 characters']
    },

    // Business owner details
    ownerName: {
        type: String,
        required: [true, 'Owner name is required'],
        trim: true,
        minlength: [2, 'Owner name must contain at least 2 characters'],
        maxlength: [60, 'Owner name cannot exceed 60 characters']
    },

    email: {
        type: String,
        required: [true, 'Merchant email is required'],
        unique: true,
        lowercase: true,
        trim: true,
        match: [
            /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
            'Please provide a valid email address'
        ]
    },

    phone: {
        type: String,
        required: [true, 'Phone number is required'],
        trim: true,
        match: [
            /^\+?[1-9]\d{7,14}$/,
            'Please provide a valid phone number'
        ]
    },

    // Business location
    businessAddress: {
        type: String,
        required: [true, 'Business address is required'],
        trim: true,
        maxlength: [250, 'Address cannot exceed 250 characters']
    },

    city: {
        type: String,
        required: [true, 'City is required'],
        trim: true,
        maxlength: [60, 'City cannot exceed 60 characters']
    },

    // Example: Electronics, Fashion, Furniture
    businessCategory: {
        type: String,
        required: [true, 'Business category is required'],
        trim: true,
        maxlength: [50, 'Category cannot exceed 50 characters']
    },

    // Merchant account status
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

    // Merchant registration date
    registrationDate: {
        type: Date,
        default: Date.now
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

merchantSchema.index({ city: 1 });
merchantSchema.index({ isDeleted: 1, createdAt: -1 });
merchantSchema.index({ isDeleted: 1, city: 1 });

// Create Merchant Model
const Merchant = mongoose.model('Merchant', merchantSchema);

module.exports = Merchant;
