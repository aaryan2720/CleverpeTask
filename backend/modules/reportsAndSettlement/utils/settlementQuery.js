const Order = require('../../../models/Order');
const Customer = require('../../../models/Customer');
const Merchant = require('../../../models/Merchant');
const Lender = require('../../../models/Lender');

const STATUS_INPUT_MAP = {
    PENDING: 'PENDING',
    PROCESSING: 'PROCESSING',
    PAID: 'PAID',
    COMPLETED: 'PAID',
    FAILED: 'FAILED'
};

const STATUS_DISPLAY_MAP = {
    PAID: 'Completed',
    PENDING: 'Pending',
    PROCESSING: 'Processing',
    FAILED: 'Failed'
};

const paiseToRupees = (paise = 0) => Number((paise / 100).toFixed(2));

const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const normalizeSettlementStatus = (value) => {
    if (typeof value !== 'string' || !value.trim()) {
        return { status: null };
    }

    const mapped = STATUS_INPUT_MAP[value.trim().toUpperCase()];
    if (!mapped) {
        return {
            error: 'Invalid settlement status. Allowed values: PENDING, PROCESSING, PAID (or Completed), FAILED.'
        };
    }

    return { status: mapped };
};

const buildSettlementLookupStages = () => [
    {
        $lookup: {
            from: Customer.collection.name,
            localField: 'customerId',
            foreignField: '_id',
            as: 'customer'
        }
    },
    {
        $unwind: {
            path: '$customer',
            preserveNullAndEmptyArrays: true
        }
    },
    {
        $lookup: {
            from: Merchant.collection.name,
            localField: 'merchantId',
            foreignField: '_id',
            as: 'merchant'
        }
    },
    {
        $unwind: {
            path: '$merchant',
            preserveNullAndEmptyArrays: true
        }
    },
    {
        $lookup: {
            from: Lender.collection.name,
            localField: 'settlement.lenderId',
            foreignField: '_id',
            as: 'lender'
        }
    },
    {
        $unwind: {
            path: '$lender',
            preserveNullAndEmptyArrays: true
        }
    }
];

const buildSettlementPipeline = ({ start, end, status, search }) => {
    const initialMatch = {
        orderDate: { $gte: start, $lte: end }
    };

    if (status) {
        initialMatch['settlement.paymentStatus'] = status;
    }

    const pipeline = [
        { $match: initialMatch },
        ...buildSettlementLookupStages()
    ];

    if (typeof search === 'string' && search.trim()) {
        const regex = new RegExp(escapeRegex(search.trim()), 'i');
        pipeline.push({
            $match: {
                $or: [
                    { orderId: regex },
                    { 'settlement.transactionReference': regex },
                    { 'customer.fullName': regex },
                    { 'merchant.businessName': regex },
                    { 'lender.lenderName': regex }
                ]
            }
        });
    }

    return pipeline;
};

const formatSettlementRecord = (doc) => {
    const items = (doc.items || []).map((item) => ({
        itemId: item.itemId,
        itemName: item.itemName,
        quantity: item.quantity,
        unitPrice: paiseToRupees(item.unitPrice || 0),
        subtotal: paiseToRupees(item.subtotal || 0)
    }));

    const paymentStatus = doc.settlement?.paymentStatus || 'PENDING';

    return {
        id: doc._id,
        orderId: doc.orderId,
        orderDate: doc.orderDate,
        orderStatus: doc.orderStatus,
        customerName: doc.customer?.fullName || 'Unknown Customer',
        customer: doc.customer
            ? {
                _id: doc.customer._id,
                fullName: doc.customer.fullName,
                email: doc.customer.email,
                phone: doc.customer.phone,
                city: doc.customer.city
            }
            : null,
        merchantName: doc.merchant?.businessName || 'Unknown Merchant',
        merchant: doc.merchant
            ? {
                _id: doc.merchant._id,
                businessName: doc.merchant.businessName,
                ownerName: doc.merchant.ownerName,
                city: doc.merchant.city
            }
            : null,
        lenderName: doc.lender?.lenderName || 'Unknown Lender',
        lender: doc.lender
            ? {
                _id: doc.lender._id,
                lenderName: doc.lender.lenderName,
                lenderCode: doc.lender.lenderCode
            }
            : null,
        totalQuantity: doc.totalQuantity || 0,
        items,
        emiDetails: {
            schemeName: doc.emiDetails?.schemeName || null,
            tenureMonths: doc.emiDetails?.tenureMonths || null,
            monthlyEmi: paiseToRupees(doc.emiDetails?.monthlyEmi || 0),
            downPayment: paiseToRupees(doc.emiDetails?.downPayment || 0),
            financedAmount: paiseToRupees(doc.emiDetails?.financedAmount || 0)
        },
        orderAmount: paiseToRupees(doc.totalAmount || 0),
        platformFee: paiseToRupees(doc.settlement?.deductions || 0),
        settlementAmount: paiseToRupees(doc.settlement?.paymentAmount || 0),
        settlementStatus: paymentStatus,
        settlementStatusLabel: STATUS_DISPLAY_MAP[paymentStatus] || paymentStatus,
        settlementDate: doc.settlement?.settlementDate || null,
        transactionReference: doc.settlement?.transactionReference || null
    };
};

module.exports = {
    Order,
    STATUS_DISPLAY_MAP,
    paiseToRupees,
    normalizeSettlementStatus,
    buildSettlementPipeline,
    formatSettlementRecord
};

