
const Lender = require('../../../models/Lender');

const generateUniqueLenderCode = async () => {
    const existing = await Lender.find({ lenderCode: /^LND-\d+$/i })
        .select('lenderCode')
        .lean();

    let maxNum = 1000;
    for (const item of existing) {
        const num = parseInt(String(item.lenderCode).replace(/^LND-/i, ''), 10);
        if (!Number.isNaN(num) && num > maxNum) {
            maxNum = num;
        }
    }

    let nextNum = maxNum + 1;
    let candidate = `LND-${nextNum}`;
    // Guard against concurrent inserts
    while (await Lender.exists({ lenderCode: candidate })) {
        nextNum += 1;
        candidate = `LND-${nextNum}`;
    }
    return candidate;
};

// POST /api/lenders
const createLender = async (req, res) => {
    try {
        const {
            lenderName,
            lenderCode,
            email,
            phone,
            status
        } = req.body;

        const normalizedPhone = phone ? String(phone).replace(/[\s()-]/g, '').trim() : null;
        const resolvedCode = lenderCode && String(lenderCode).trim()
            ? String(lenderCode).trim().toUpperCase()
            : await generateUniqueLenderCode();

        const lender = await Lender.create({
            lenderName,
            lenderCode: resolvedCode,
            email: email?.trim() || null,
            phone: normalizedPhone || null,
            status,
            createdBy: req.user.id,
            updatedBy: req.user.id
        });

        return res.status(201).json({
            success: true,
            message: 'Lender created successfully',
            data: lender
        });

    } catch (error) {
        if (error.code === 11000) {
            return res.status(409).json({
                success: false,
                message: 'Lender code already exists'
            });
        }

        if (error.name === 'ValidationError') {
            return res.status(400).json({
                success: false,
                message: error.message
            });
        }

        return res.status(500).json({
            success: false,
            message: 'Failed to create lender',
            error: error.message
        });
    }
};

module.exports = createLender;
