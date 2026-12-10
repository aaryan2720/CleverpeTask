const jwt = require('jsonwebtoken');
const User = require('../models/User');

const protect = async (req, res, next) => {
    try {
        const token = req.cookies?.cleverpe_token;

        if (!token) {
            return res.status(401).json({
                success: false,
                message: 'Unauthorized. Please login.'
            });
        }

        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        console.log('Decoded Token:', decoded);
        const user = await User.findById(decoded.sub);

        if (!user || user.accountStatus !== 'ACTIVE') {
            return res.status(401).json({
                success: false,
                message: 'Unauthorized'
            });
        }

        req.user = {
            id: user._id,
            name: user.name,
            email: user.email,
            role: user.role
        };

        next();

    } catch (error) {
        return res.status(401).json({
            success: false,
            message: 'Unauthorized. Invalid or expired token.'
        });
    }
};

// Admin-only authorization
const adminOnly = (req, res, next) => {
    if (req.user?.role !== 'ADMIN') {
        return res.status(403).json({
            success: false,
            message: 'Forbidden. Admin access required.'
        });
    }

    next();
};

module.exports = {
    protect,
    adminOnly
};