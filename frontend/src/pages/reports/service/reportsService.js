import { getOrdersStore } from '../../getAllOrders/service/ordersMockData';

const REFERENCE_DATE = new Date('2026-12-10T23:59:59');

function isWithinPeriod(orderDateStr, period, customRange) {
  const date = new Date(`${orderDateStr}T00:00:00`);
  if (Number.isNaN(date.getTime())) return false;

  if (period === 'Today') {
    return orderDateStr === '2026-12-10';
  }
  if (period === 'This Week') {
    const diffDays = (REFERENCE_DATE - date) / (1000 * 60 * 60 * 24);
    return diffDays >= 0 && diffDays <= 7;
  }
  if (period === 'This Month') {
    return orderDateStr >= '2026-12-01' && orderDateStr <= '2026-12-31';
  }
  if (period === 'Custom' && customRange?.start && customRange?.end) {
    return orderDateStr >= customRange.start && orderDateStr <= customRange.end;
  }
  return true;
}

export function fetchSettlementReport({
  period = 'This Month',
  customRange = { start: '2026-12-01', end: '2026-12-10' },
  search = '',
} = {}) {
  const all = getOrdersStore();
  const periodRecords = all.filter((o) => isWithinPeriod(o.orderDate, period, customRange));

  const q = search.trim().toLowerCase();
  const filteredRecords = q
    ? periodRecords.filter(
        (r) =>
          r.orderId.toLowerCase().includes(q) ||
          r.merchantName.toLowerCase().includes(q) ||
          r.customerName.toLowerCase().includes(q)
      )
    : periodRecords;

  const totalOrderAmount = periodRecords.reduce((sum, r) => sum + r.orderAmount, 0);
  const processingFee = periodRecords.reduce((sum, r) => sum + (r.platformFee || 0), 0);
  const merchantSettlementAmount = periodRecords
    .filter((r) => r.settlementStatus === 'Completed')
    .reduce((sum, r) => sum + r.settlementAmount, 0);
  const pendingSettlementAmount = periodRecords
    .filter((r) => r.settlementStatus === 'Pending' || r.settlementStatus === 'Processing')
    .reduce((sum, r) => sum + r.settlementAmount, 0);

  return {
    records: filteredRecords,
    overview: {
      totalOrderAmount,
      processingFee,
      merchantSettlementAmount,
      pendingSettlementAmount,
    },
  };
}
