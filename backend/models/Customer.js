
// models/Customer.js

const mongoose = require('mongoose');

// Customer Schema
const customerSchema = new mongoose.Schema({

    // Customer's personal details
    fullName: {
        type: String,
        required: [true, 'Customer name is required'],
        trim: true,
        minlength: [2, 'Name must contain at least 2 characters'],
        maxlength: [80, 'Name cannot exceed 80 characters']
    },

    email: {
        type: String,
        required: [true, 'Customer email is required'],
        lowercase: true,
        trim: true,
        match: [
            /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
            'Please provide a valid email address'
        ]
    },

    phone: {
        type: String,
        required: [true, 'Customer phone is required'],
        trim: true,
        match: [
            /^(?:\+91)?[1-9]\d{9}$/,
            'Please provide a valid 10-digit phone number'
        ]
    },

    // Customer location
    city: {
        type: String,
        required: [true, 'City is required'],
        trim: true,
        maxlength: [60, 'City cannot exceed 60 characters']
    },

    address: {
        type: String,
        required: [true, 'Address is required'],
        trim: true,
        maxlength: [250, 'Address cannot exceed 250 characters']
    },

    // Customer registration date
    registrationDate: {
        type: Date,
        default: Date.now
    },

    // Customer account status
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
customerSchema.index({ email: 1 });
customerSchema.index({ isDeleted: 1, createdAt: -1 });
customerSchema.index({ city: 1 });
customerSchema.index({ isDeleted: 1, city: 1 });

// Create Customer Model
const Customer = mongoose.model('Customer', customerSchema);

module.exports = Customer;
