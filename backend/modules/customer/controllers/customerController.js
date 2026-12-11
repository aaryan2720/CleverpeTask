
const mongoose = require('mongoose');
const Customer = require('../../../models/Customer');
const Order = require('../../../models/Order');
const Lender = require('../../../models/Lender');

// Escape special regex characters in search input
const escapeRegex = (value) => {
    return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
};

// 1. Create Customer
const createCustomer = async (req, res) => {
    try {
        const {
            fullName,
            email,
            phone,
            city,
            address,
            status,
            registrationDate
        } = req.body;

        const customer = await Customer.create({
            fullName,
            email,
            phone,
            city,
            address,
            status,
            registrationDate,
            createdBy: req.user.id,
            updatedBy: req.user.id
        });

        return res.status(201).json({
            success: true,
            message: 'Customer created successfully',
            data: customer
        });

    } catch (error) {
        if (error.name === 'ValidationError') {
            return res.status(400).json({
                success: false,
                message: error.message
            });
        }

        return res.status(500).json({
            success: false,
            message: 'Failed to create customer',
            error: error.message
        });
    }
};

// 2. Get All Customers with Pagination, Search and Filters
const getAllCustomers = async (req, res) => {
    try {
        let { page = 1, limit = 10, search, status, city } = req.query;

        page = Math.max(1, parseInt(page, 10) || 1);
        limit = Math.min(100, Math.max(1, parseInt(limit, 10) || 10));

        const filter = {
            isDeleted: false
        };

        // Search by name, email, phone or city
        if (search && search.trim()) {
            const searchRegex = new RegExp(escapeRegex(search.trim()), 'i');

            filter.$or = [
                { fullName: searchRegex },
                { email: searchRegex },
                { phone: searchRegex },
                { city: searchRegex }
            ];
        }

        if (status) {
            if (!['ACTIVE', 'INACTIVE'].includes(status.toUpperCase())) {
                return res.status(400).json({
                    success: false,
                    message: 'Invalid customer status'
                });
            }

            filter.status = status.toUpperCase();
        }

        if (city) {
            filter.city = new RegExp(`^${escapeRegex(city.trim())}$`, 'i');
        }

        const skip = (page - 1) * limit;

        const [customers, totalCustomers] = await Promise.all([
            Customer.find(filter)
                .populate('createdBy', 'name email')
                .populate('updatedBy', 'name email')
                .sort({ createdAt: -1 })
                .skip(skip)
                .limit(limit)
                .lean(),

            Customer.countDocuments(filter)
        ]);

        return res.status(200).json({
            success: true,
            message: 'Customers fetched successfully',
            data: customers,
            pagination: {
                currentPage: page,
                limit,
                totalCustomers,
                totalPages: Math.ceil(totalCustomers / limit)
            }
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: 'Failed to fetch customers',
            error: error.message
        });
    }
};

// 3. Get Customer By ID
const getCustomerById = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid customer ID'
            });
        }

        const customer = await Customer.findOne({
            _id: id,
            isDeleted: false
        })
            .populate('createdBy', 'name email')
            .populate('updatedBy', 'name email');

        if (!customer) {
            return res.status(404).json({
                success: false,
                message: 'Customer not found'
            });
        }

        return res.status(200).json({
            success: true,
            message: 'Customer fetched successfully',
            data: customer
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: 'Failed to fetch customer',
            error: error.message
        });
    }
};

// 4. Update Customer
const updateCustomer = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid customer ID'
            });
        }

        const allowedFields = [
            'fullName',
            'email',
            'phone',
            'city',
            'address',
            'status',
            'registrationDate'
        ];

        const updates = {};

        allowedFields.forEach((field) => {
            if (req.body[field] !== undefined) {
                updates[field] = req.body[field];
            }
        });

        if (Object.keys(updates).length === 0) {
            return res.status(400).json({
                success: false,
                message: 'No valid fields provided for update'
            });
        }

        if (updates.email !== undefined) {
            updates.email = updates.email.trim().toLowerCase();
        }

        updates.updatedBy = req.user.id;

        const customer = await Customer.findOneAndUpdate(
            {
                _id: id,
                isDeleted: false
            },
            { $set: updates },
            {
                new: true,
                runValidators: true
            }
        )
            .populate('createdBy', 'name email')
            .populate('updatedBy', 'name email');

        if (!customer) {
            return res.status(404).json({
                success: false,
                message: 'Customer not found'
            });
        }

        return res.status(200).json({
            success: true,
            message: 'Customer updated successfully',
            data: customer
        });

    } catch (error) {
        if (error.name === 'ValidationError') {
            return res.status(400).json({
                success: false,
                message: error.message
            });
        }

        return res.status(500).json({
            success: false,
            message: 'Failed to update customer',
            error: error.message
        });
    }
};

// 5. Soft Delete Customer
const deleteCustomer = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid customer ID'
            });
        }

        const customer = await Customer.findOneAndUpdate(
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
            { new: true }
        );

        if (!customer) {
            return res.status(404).json({
                success: false,
                message: 'Customer not found or already deleted'
            });
        }

        return res.status(200).json({
            success: true,
            message: 'Customer deleted successfully'
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: 'Failed to delete customer',
            error: error.message
        });
    }
};

// 6. Get Customer Order History
const getCustomerOrders = async (req, res) => {
    try {
        const { id } = req.params;
        let { page = 1, limit = 10 } = req.query;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid customer ID'
            });
        }

        page = Math.max(1, parseInt(page, 10) || 1);
        limit = Math.min(100, Math.max(1, parseInt(limit, 10) || 10));

        const customer = await Customer.findOne({
            _id: id,
            isDeleted: false
        }).select('_id fullName email phone');

        if (!customer) {
            return res.status(404).json({
                success: false,
                message: 'Customer not found'
            });
        }

        const filter = { customerId: id };

        const skip = (page - 1) * limit;

        const [orders, totalOrders] = await Promise.all([
            Order.find(filter)
                .populate('merchantId', 'businessName city')
                .populate('settlement.lenderId', 'lenderName lenderCode')
                .sort({ orderDate: -1 })
                .skip(skip)
                .limit(limit)
                .lean(),

            Order.countDocuments(filter)
        ]);

        return res.status(200).json({
            success: true,
            message: 'Customer order history fetched successfully',
            customer,
            data: orders,
            pagination: {
                currentPage: page,
                limit,
                totalOrders,
                totalPages: Math.ceil(totalOrders / limit)
            }
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: 'Failed to fetch customer order history',
            error: error.message
        });
    }
};

module.exports = {
    createCustomer,
    getAllCustomers,
    getCustomerById,
    updateCustomer,
    deleteCustomer,
    getCustomerOrders
};
