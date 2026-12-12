const ORDER_STATUS_TO_UI = {
    DELIVERED: 'Completed',
    PROCESSING: 'Processing',
    PLACED: 'Pending',
    CANCELLED: 'Cancelled'
};

const UI_TO_ORDER_STATUS = {
    Completed: 'DELIVERED',
    DELIVERED: 'DELIVERED',
    Processing: 'PROCESSING',
    PROCESSING: 'PROCESSING',
    Pending: 'PLACED',
    PLACED: 'PLACED',
    Cancelled: 'CANCELLED',
    CANCELLED: 'CANCELLED'
};

const SETTLEMENT_STATUS_TO_UI = {
    PAID: 'Completed',
    PROCESSING: 'Processing',
    PENDING: 'Pending',
    FAILED: 'Failed'
};

const UI_TO_SETTLEMENT_STATUS = {
    Completed: 'PAID',
    PAID: 'PAID',
    Processing: 'PROCESSING',
    PROCESSING: 'PROCESSING',
    Pending: 'PENDING',
    PENDING: 'PENDING',
    Failed: 'FAILED',
    FAILED: 'FAILED'
};

const paiseToRupees = (paise) => Math.round((Number(paise) || 0) / 100);
const rupeesToPaise = (rupees) => Math.max(0, Math.round((Number(rupees) || 0) * 100));

function formatOrderDoc(doc) {
    if (!doc) return null;
    const customer = doc.customerId && typeof doc.customerId === 'object' ? doc.customerId : null;
    const merchant = doc.merchantId && typeof doc.merchantId === 'object' ? doc.merchantId : null;
    const lender = doc.settlement?.lenderId && typeof doc.settlement.lenderId === 'object'
        ? doc.settlement.lenderId
        : null;

    const firstItem = Array.isArray(doc.items) && doc.items.length > 0 ? doc.items[0] : null;
    const schemeName = doc.emiDetails?.schemeName || 'Standard EMI';
    const financingProduct = schemeName.toLowerCase().includes('zero') || schemeName.toLowerCase().includes('no-cost')
        ? 'No-Cost EMI'
        : schemeName.toLowerCase().includes('low')
            ? 'Low-Cost EMI'
            : 'Standard EMI';

    return {
        id: doc._id.toString(),
        _id: doc._id.toString(),
        orderId: doc.orderId,
        customerId: customer?._id ? customer._id.toString() : String(doc.customerId || ''),
        customerName: customer?.fullName || 'Unknown Customer',
        customerPhone: customer?.phone || '—',
        customerCity: customer?.city || '—',
        customerEmail: customer?.email || '—',
        customerAddress: customer?.address || '',
        merchantId: merchant?._id ? merchant._id.toString() : String(doc.merchantId || ''),
        merchantName: merchant?.businessName || 'Unknown Merchant',
        merchantCategory: merchant?.businessCategory || '—',
        merchantCity: merchant?.city || '—',
        merchantContact: merchant?.ownerName || '—',
        lenderId: lender?._id ? lender._id.toString() : String(doc.settlement?.lenderId || ''),
        lenderName: lender?.lenderName || 'Unknown Lender',
        productName: firstItem?.itemName || 'Order Item',
        quantity: doc.totalQuantity || firstItem?.quantity || 1,
        unitPrice: paiseToRupees(firstItem?.unitPrice || doc.totalAmount || 0),
        items: (doc.items || []).map((it) => ({
            itemId: it.itemId,
            itemName: it.itemName,
            quantity: it.quantity,
            unitPrice: paiseToRupees(it.unitPrice),
            subtotal: paiseToRupees(it.subtotal)
        })),
        financingProduct,
        financingScheme: schemeName,
        tenureMonths: doc.emiDetails?.tenureMonths || 6,
        orderDate: doc.orderDate ? new Date(doc.orderDate).toISOString().slice(0, 10) : '',
        orderAmount: paiseToRupees(doc.totalAmount),
        downPayment: paiseToRupees(doc.emiDetails?.downPayment || 0),
        monthlyEmi: paiseToRupees(doc.emiDetails?.monthlyEmi || 0),
        orderStatus: ORDER_STATUS_TO_UI[doc.orderStatus] || doc.orderStatus,
        settlementAmount: paiseToRupees(doc.settlement?.paymentAmount || 0),
        platformFee: paiseToRupees(doc.settlement?.deductions || 0),
        settlementStatus: SETTLEMENT_STATUS_TO_UI[doc.settlement?.paymentStatus] || 'Pending',
        settlementDate: doc.settlement?.settlementDate
            ? new Date(doc.settlement.settlementDate).toISOString().slice(0, 10)
            : ''
    };
}

module.exports = {
    ORDER_STATUS_TO_UI,
    UI_TO_ORDER_STATUS,
    SETTLEMENT_STATUS_TO_UI,
    UI_TO_SETTLEMENT_STATUS,
    paiseToRupees,
    rupeesToPaise,
    formatOrderDoc
};
