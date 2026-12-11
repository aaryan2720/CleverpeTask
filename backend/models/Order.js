

const mongoose = require('mongoose');

// Reusable validation for monetary values stored in paise
const moneyValidation = {
    validator: Number.isSafeInteger,
    message: 'Amount must be a valid integer in paise'
};

// Embedded Order Item Schema
const orderItemSchema = new mongoose.Schema({

    itemId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Item',
        required: [true, 'Item reference is required']
    },

    // Product snapshot at the time of order
    itemName: {
        type: String,
        required: [true, 'Item name is required'],
        trim: true
    },

    quantity: {
        type: Number,
        required: [true, 'Quantity is required'],
        min: [1, 'Quantity must be at least 1'],
        validate: {
            validator: Number.isInteger,
            message: 'Quantity must be a whole number'
        }
    },

    // Unit price in paise
    unitPrice: {
        type: Number,
        required: [true, 'Unit price is required'],
        min: [1, 'Unit price must be greater than zero'],
        validate: moneyValidation
    },

    // Total for this item in paise
    subtotal: {
        type: Number,
        required: [true, 'Item subtotal is required'],
        min: [1, 'Subtotal must be greater than zero'],
        validate: moneyValidation
    }

}, { _id: false });


// Embedded EMI Details Schema
const emiDetailsSchema = new mongoose.Schema({

    schemeName: {
        type: String,
        required: [true, 'EMI scheme name is required'],
        trim: true,
        maxlength: [100, 'Scheme name cannot exceed 100 characters']
    },

    tenureMonths: {
        type: Number,
        required: [true, 'EMI tenure is required'],
        enum: {
            values: [3, 6, 9, 12, 18, 24],
            message: 'Invalid EMI tenure'
        }
    },

    // Monthly EMI in paise
    monthlyEmi: {
        type: Number,
        required: [true, 'Monthly EMI is required'],
        min: [1, 'Monthly EMI must be greater than zero'],
        validate: moneyValidation
    },

    // Down payment in paise
    downPayment: {
        type: Number,
        required: [true, 'Down payment is required'],
        min: [0, 'Down payment cannot be negative'],
        validate: moneyValidation
    },

    // Amount financed by the lender in paise
    financedAmount: {
        type: Number,
        required: [true, 'Financed amount is required'],
        min: [0, 'Financed amount cannot be negative'],
        validate: moneyValidation
    }

}, { _id: false });


// Embedded Settlement Schema
const settlementSchema = new mongoose.Schema({

    // Financing partner responsible for the settlement
    lenderId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Lender',
        required: [true, 'Lender reference is required']
    },

    // Merchant receiving the settlement
    merchantId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Merchant',
        required: [true, 'Settlement merchant reference is required']
    },

    // Final amount paid to merchant, in paise
    paymentAmount: {
        type: Number,
        required: [true, 'Settlement amount is required'],
        min: [0, 'Settlement amount cannot be negative'],
        validate: moneyValidation
    },

    // Lender-to-merchant payment status
    paymentStatus: {
        type: String,
        enum: ['PENDING', 'PROCESSING', 'PAID', 'FAILED'],
        default: 'PENDING',
        required: true
    },

    settlementDate: {
        type: Date,
        default: null
    },

    transactionReference: {
        type: String,
        trim: true,
        maxlength: [100, 'Transaction reference cannot exceed 100 characters'],
        default: null
    },

    // Deductions in paise
    deductions: {
        type: Number,
        default: 0,
        min: [0, 'Deductions cannot be negative'],
        validate: moneyValidation
    }

}, { _id: false });


// Main Order Schema
const orderSchema = new mongoose.Schema({

    // Human-readable unique order ID
    orderId: {
        type: String,
        required: [true, 'Order ID is required'],
        unique: true,
        uppercase: true,
        trim: true
    },

    // Customer who placed the order
    customerId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Customer',
        required: [true, 'Customer reference is required']
    },

    // Merchant associated with the order
    merchantId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Merchant',
        required: [true, 'Merchant reference is required']
    },

    // Products purchased in the order
    items: {
        type: [orderItemSchema],
        required: true,
        validate: {
            validator: items => items.length > 0,
            message: 'An order must contain at least one item'
        }
    },

    totalQuantity: {
        type: Number,
        required: [true, 'Total quantity is required'],
        min: [1, 'Total quantity must be at least 1'],
        validate: {
            validator: Number.isInteger,
            message: 'Total quantity must be a whole number'
        }
    },

    // Total order amount in paise
    totalAmount: {
        type: Number,
        required: [true, 'Total amount is required'],
        min: [1, 'Total amount must be greater than zero'],
        validate: moneyValidation
    },

    // Embedded EMI information
    emiDetails: {
        type: emiDetailsSchema,
        required: [true, 'EMI details are required']
    },

    // Embedded lender-to-merchant settlement
    settlement: {
        type: settlementSchema,
        required: [true, 'Settlement details are required']
    },

    // Order lifecycle status
    orderStatus: {
        type: String,
        enum: [
            'PLACED',
            'PROCESSING',
            'DELIVERED',
            'CANCELLED'
        ],
        default: 'PLACED',
        required: true
    },

    // Date when order was placed
    orderDate: {
        type: Date,
        default: Date.now,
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


// Ensure settlement merchant matches the order merchant
orderSchema.pre('validate', function () {

    if (
        this.merchantId &&
        this.settlement &&
        this.settlement.merchantId &&
        !this.merchantId.equals(this.settlement.merchantId)
    ) {
        this.invalidate(
            'settlement.merchantId',
            'Settlement merchant must match the order merchant'
        );
    }
});


// Indexes
orderSchema.index({ orderId: 1 }, { unique: true });
orderSchema.index({ customerId: 1, orderDate: -1 });
orderSchema.index({ merchantId: 1, orderDate: -1 });

orderSchema.index({ 'settlement.lenderId': 1 });
orderSchema.index({ 'settlement.paymentStatus': 1 });

// Create Order Model
const Order = mongoose.model('Order', orderSchema);

module.exports = Order;
