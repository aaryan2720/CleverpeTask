import axiosInstance from '../../../api/axiosInstance';
import { resolveDashboardDateParams } from '../utils/dateRangeParams';

const STATUS_LABEL_MAP = {
  DELIVERED: 'Completed',
  PROCESSING: 'Processing',
  PLACED: 'Pending',
  CANCELLED: 'Cancelled',
  PAID: 'Completed',
  PENDING: 'Pending',
  FAILED: 'Cancelled',
};

export async function getRecentOrders(limit = 6, range = 'month', customDates = {}) {
  const dateParams = resolveDashboardDateParams(range, customDates);
  const response = await axiosInstance.get('/reports/settlements', {
    params: {
      ...dateParams,
      page: 1,
      limit,
      sortBy: 'orderDate',
      sortOrder: 'desc',
    },
  });

  const payload = response.data?.data ?? response.data;
  const records = Array.isArray(payload?.records)
    ? payload.records
    : Array.isArray(payload)
      ? payload
      : [];

  return records.slice(0, limit).map((r) => ({
    id: r.orderId ? `#${r.orderId}` : '—',
    customer: r.customerName || r.customer || '—',
    merchant: r.merchantName || r.merchant || '—',
    lender: r.lenderName || r.lender || '—',
    date: r.orderDate
      ? new Date(r.orderDate).toLocaleDateString('en-US', {
          month: 'short',
          day: '2-digit',
          year: 'numeric',
        })
      : '—',
    amount: `₹${Number(r.orderAmount || 0).toLocaleString('en-IN')}`,
    status: STATUS_LABEL_MAP[r.orderStatus || r.settlementStatus] || r.orderStatus || 'Pending',
  }));
}
