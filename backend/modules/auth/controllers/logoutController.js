
const { COOKIE_NAME, getCookieOptions } = require('../utils/cookieOptions');

// POST /api/auth/logout
const logout = async (req, res) => {
    res.clearCookie(COOKIE_NAME, getCookieOptions({ includeMaxAge: false }));

    return res.status(200).json({
        success: true,
        message: 'Logout successful'
    });
};

module.exports = logout;
