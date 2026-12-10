
const mongoose = require('mongoose');

// User Schema
const userSchema = new mongoose.Schema({

    // Admin's full name
    name: {
        type: String,
        required: [true, 'Name is required'],
        trim: true,
        minlength: [2, 'Name must contain at least 2 characters'],
        maxlength: [50, 'Name cannot exceed 50 characters']
    },

    // Admin's email address
    email: {
        type: String,
        required: [true, 'Email is required'],
        unique: true,
        lowercase: true,
        trim: true,
        match: [
            /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
            'Please provide a valid email address'
        ]
    },

    // Store only the bcrypt-hashed password
    passwordHash: {
        type: String,
        required: [true, 'Password hash is required'],
        select: false
    },

    // Only ADMIN role is supported in our current project
    role: {
        type: String,
        enum: ['ADMIN'],
        default: 'ADMIN',
        required: true
    },

    // Account availability
    accountStatus: {
        type: String,
        enum: ['ACTIVE', 'INACTIVE'],
        default: 'ACTIVE',
        required: true
    },

    // Last successful login
    lastLoginAt: {
        type: Date,
        default: null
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

// Index for faster email lookup
userSchema.index({ email: 1 }, { unique: true });

// Create User Model
const User = mongoose.model('User', userSchema);

module.exports = User;
