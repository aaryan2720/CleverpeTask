const jwt = require('jsonwebtoken');

const generateToken = (user) => {
    return jwt.sign(
        {
            role: user.role
        },
        process.env.JWT_SECRET,
        {
            subject: user._id.toString(),
            expiresIn: process.env.JWT_EXPIRES_IN || '7d'
        }
    );
};

module.exports = generateToken;