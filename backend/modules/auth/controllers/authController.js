const bcrypt = require('bcrypt');
const User = require('../../../models/User');
const generateToken = require('../utils/tokenUtils');

const COOKIE_NAME = 'cleverpe_token';

const cookieOptions = {
    httpOnly: true,
    secure: process.env.COOKIE_SECURE === 'true',
    sameSite: process.env.COOKIE_SAME_SITE || 'lax',
    path: '/',
    maxAge: 7 * 24 * 60 * 60 * 1000
};

// POST /api/auth/login
const login = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                success: false,
                message: 'Email and password are required'
            });
        }

        const user = await User.findOne({
            email: email.toLowerCase().trim(),
            role: 'ADMIN'
        }).select('+passwordHash');

        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'user not found'
            });
        }

        if (user.accountStatus !== 'ACTIVE') {
            return res.status(401).json({
                success: false,
                message: 'Your account is inactive'
            });
        }

        const isPasswordValid = await bcrypt.compare(
            password,
            user.passwordHash
        );

        if (!isPasswordValid) {
            return res.status(401).json({
                success: false,
                message: 'Invalid email or password'
            });
        }

        const token = generateToken(user);

        user.lastLoginAt = new Date();
        await user.save();

        res.cookie(COOKIE_NAME, token, cookieOptions);

        return res.status(200).json({
            success: true,
            message: 'Login successful',
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role
            }
        });

    } catch (error) {
        console.error('Login error:', error);

        return res.status(500).json({
            success: false,
            message: 'Internal server error'
        });
    }
};

// POST /api/auth/logout
const logout = async (req, res) => {
    await res.clearCookie(COOKIE_NAME, {
        httpOnly: true,
        secure: process.env.COOKIE_SECURE === 'true',
        sameSite: process.env.COOKIE_SAME_SITE || 'lax',
        path: '/'
    });

    return res.status(200).json({
        success: true,
        message: 'Logout successful'
    });
};

// GET /api/auth/me
const getMe = async (req, res) => {
    try {
        const user = await User.findById(req.user.id);

        if (!user || user.accountStatus !== 'ACTIVE') {
            return res.status(401).json({
                success: false,
                message: 'Unauthorized'
            });
        }

        return res.status(200).json({
            success: true,
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role
            }
        });

    } catch (error) {
        console.error('Get current user error:', error);

        return res.status(500).json({
            success: false,
            message: 'Internal server error'
        });
    }
};

module.exports = {
    login,
    logout,
    getMe
};