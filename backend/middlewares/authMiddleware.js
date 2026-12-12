const jwt = require('jsonwebtoken');
const User = require('../models/User');

const extractToken = (req) => {
    if (req.cookies?.teamB_token) {
        return req.cookies.teamB_token;
    }

    const authHeader = req.headers?.authorization;
    if (authHeader && authHeader.startsWith('Bearer ')) {
        return authHeader.slice(7).trim();
    }

    return null;
};

const protect = async (req, res, next) => {
    try {
        const token = extractToken(req);

        if (!token) {
            return res.status(401).json({
                success: false,
                message: 'Unauthorized. Please login.'
            });
        }

        const decoded = jwt.verify(token, process.env.JWT_SECRET);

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