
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
        const {
            search,
            city,
            status,
            dateFrom,
            dateTo,
            sortBy = 'newest',
            page = 1,
            limit = 10
        } = req.query;

        // Always exclude soft-deleted customers.
        const filter = {
            isDeleted: false
        };

        // Search by customer name, phone, email, or exact MongoDB ID.
        if (search && search.trim()) {
            const searchValue = search.trim();

            // Escape special regex characters.
            const escapedSearch = searchValue.replace(
                /[.*+?^${}()|[\]\\]/g,
                '\\$&'
            );

            const searchConditions = [
                { fullName: { $regex: escapedSearch, $options: 'i' } },
                { phone: { $regex: escapedSearch, $options: 'i' } },
                { email: { $regex: escapedSearch, $options: 'i' } }
            ];

            // MongoDB _id search must be an exact 24-character ObjectId.
            if (/^[0-9a-fA-F]{24}$/.test(searchValue)) {
                searchConditions.push({ _id: searchValue });
            }

            filter.$or = searchConditions;
        }

        // Filter by city (exact match, case-insensitive).
        if (city && city.trim()) {
            const escapedCity = city.trim().replace(
                /[.*+?^${}()|[\]\\]/g,
                '\\$&'
            );

            filter.city = {
                $regex: `^${escapedCity}$`,
                $options: 'i'
            };
        }

        // Filter by customer status.
        if (status) {
            const normalizedStatus = status.toUpperCase();

            if (!['ACTIVE', 'INACTIVE'].includes(normalizedStatus)) {
                return res.status(400).json({
                    success: false,
                    message: 'Status must be ACTIVE or INACTIVE.'
                });
            }

            filter.status = normalizedStatus;
        }

        // Filter by registration date (Date Joined).
        if (dateFrom || dateTo) {
            const registrationDateFilter = {};

            if (dateFrom) {
                const fromDate = new Date(`${dateFrom}T00:00:00.000Z`);

                if (Number.isNaN(fromDate.getTime())) {
                    return res.status(400).json({
                        success: false,
                        message: 'Invalid dateFrom value. Use YYYY-MM-DD.'
                    });
                }

                registrationDateFilter.$gte = fromDate;
            }

            if (dateTo) {
                const toDate = new Date(`${dateTo}T00:00:00.000Z`);

                if (Number.isNaN(toDate.getTime())) {
                    return res.status(400).json({
                        success: false,
                        message: 'Invalid dateTo value. Use YYYY-MM-DD.'
                    });
                }

                // Include the complete dateTo day.
                toDate.setUTCDate(toDate.getUTCDate() + 1);
                registrationDateFilter.$lt = toDate;
            }

            if (
                registrationDateFilter.$gte &&
                registrationDateFilter.$lt &&
                registrationDateFilter.$gte >= registrationDateFilter.$lt
            ) {
                return res.status(400).json({
                    success: false,
                    message: 'dateFrom cannot be later than dateTo.'
                });
            }

            filter.registrationDate = registrationDateFilter;
        }

        // Dynamic sorting.
        const sortOptions = {
            newest: { registrationDate: -1, _id: -1 },
            oldest: { registrationDate: 1, _id: 1 },
            name_asc: { fullName: 1 },
            name_desc: { fullName: -1 }
        };

        if (!sortOptions[sortBy]) {
            return res.status(400).json({
                success: false,
                message: 'Invalid sortBy value. Use newest, oldest, name_asc, or name_desc.'
            });
        }

        // Pagination validation.
        const currentPage = Math.max(1, parseInt(page, 10) || 1);
        const pageLimit = Math.min(
            100,
            Math.max(1, parseInt(limit, 10) || 10)
        );

        const skip = (currentPage - 1) * pageLimit;

        // Fetch customers and total matching count.
        const [customers, totalCustomers] = await Promise.all([
            Customer.find(filter)
                .populate('createdBy', 'name email')
                .populate('updatedBy', 'name email')
                .sort(sortOptions[sortBy])
                .skip(skip)
                .limit(pageLimit),

            Customer.countDocuments(filter)
        ]);

        return res.status(200).json({
            success: true,
            message: 'Customers fetched successfully.',
            data: customers,
            pagination: {
                currentPage,
                limit: pageLimit,
                totalCustomers,
                totalPages: Math.ceil(totalCustomers / pageLimit)
            }
        });

    } catch (error) {
        console.error('Get all customers error:', error);

        return res.status(500).json({
            success: false,
            message: 'Failed to fetch customers.',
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
