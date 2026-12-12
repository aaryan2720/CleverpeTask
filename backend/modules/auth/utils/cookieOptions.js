const COOKIE_NAME = 'teamB_token';

const getCookieOptions = ({ includeMaxAge = true } = {}) => {
    const isProduction =
        process.env.NODE_ENV === 'production' || Boolean(process.env.VERCEL);

    const secure = process.env.COOKIE_SECURE
        ? process.env.COOKIE_SECURE === 'true'
        : isProduction;

    const sameSite = process.env.COOKIE_SAME_SITE || (secure ? 'none' : 'lax');

    const options = {
        httpOnly: true,
        secure,
        sameSite,
        path: '/'
    };

    if (includeMaxAge) {
        options.maxAge = 7 * 24 * 60 * 60 * 1000;
    }

    return options;
};

module.exports = {
    COOKIE_NAME,
    getCookieOptions
};
