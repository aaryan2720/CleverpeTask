
const COOKIE_NAME = 'cleverpe_token';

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

module.exports = logout;
