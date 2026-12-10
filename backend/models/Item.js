
// models/Item.js

const mongoose = require('mongoose');

// Item Schema
const itemSchema = new mongoose.Schema({

    // Unique product/item code
    itemCode: {
        type: String,
        required: [true, 'Item code is required'],
        unique: true,
        uppercase: true,
        trim: true,
        minlength: [3, 'Item code must contain at least 3 characters'],
        maxlength: [30, 'Item code cannot exceed 30 characters']
    },

    // Product details
    itemName: {
        type: String,
        required: [true, 'Item name is required'],
        trim: true,
        minlength: [2, 'Item name must contain at least 2 characters'],
        maxlength: [100, 'Item name cannot exceed 100 characters']
    },

    description: {
        type: String,
        trim: true,
        maxlength: [500, 'Description cannot exceed 500 characters'],
        default: ''
    },

    // Merchant who sells this item
    merchantId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Merchant',
        required: [true, 'Merchant reference is required']
    },

    // Price stored in paise
    price: {
        type: Number,
        required: [true, 'Item price is required'],
        min: [1, 'Price must be greater than zero'],
        validate: {
            validator: Number.isSafeInteger,
            message: 'Price must be a valid integer in paise'
        }
    },

    // Available stock quantity
    stock: {
        type: Number,
        required: [true, 'Stock quantity is required'],
        default: 0,
        min: [0, 'Stock cannot be negative'],
        validate: {
            validator: Number.isInteger,
            message: 'Stock must be a whole number'
        }
    },

    // Item availability
    status: {
        type: String,
        enum: ['ACTIVE', 'INACTIVE'],
        default: 'ACTIVE',
        required: true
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

itemSchema.index({ merchantId: 1 });
itemSchema.index({ status: 1 });


// Create Item Model
const Item = mongoose.model('Item', itemSchema);

module.exports = Item;
