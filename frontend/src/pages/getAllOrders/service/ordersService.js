import axiosInstance from '../../../api/axiosInstance';

function toIsoDate(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function resolveDateParams(timeRange, customStart, customEnd) {
  if (!timeRange || timeRange === 'All Time') return {};
  if (timeRange === 'Custom') {
    const params = {};
    if (customStart) params.startDate = customStart;
    if (customEnd) params.endDate = customEnd;
    return params;
  }

  const end = new Date();
  const start = new Date(end);

  if (timeRange === 'Today') {
    const iso = toIsoDate(end);
    return { startDate: iso, endDate: iso };
  }
  if (timeRange === 'This Week' || timeRange === 'Last 7 Days') {
    start.setDate(end.getDate() - 6);
    return { startDate: toIsoDate(start), endDate: toIsoDate(end) };
  }
  if (timeRange === 'This Month' || timeRange === 'Last 30 Days') {
    start.setDate(end.getDate() - 29);
    return { startDate: toIsoDate(start), endDate: toIsoDate(end) };
  }

  return {};
}

export async function fetchOrders({
  search = '',
  orderId = '',
  status = 'All Status',
  merchant = 'All Merchants',
  timeRange = 'All Time',
  customStart = '',
  customEnd = '',
  page = 1,
  limit = 8,
} = {}) {
  const params = {
    ...resolveDateParams(timeRange, customStart, customEnd),
    page,
    limit,
  };

  if (search.trim()) params.search = search.trim();
  if (orderId.trim()) params.orderId = orderId.trim();
  if (status && status !== 'All Status' && status !== 'All Statuses') {
    params.status = status;
  }
  if (merchant && merchant !== 'All Merchants') {
    params.merchant = merchant;
  }

  const response = await axiosInstance.get('/orders', { params });
  const payload = response.data?.data ?? response.data ?? {};

  return {
    orders: Array.isArray(payload.orders) ? payload.orders : [],
    totalCount: payload.totalCount ?? (Array.isArray(payload.orders) ? payload.orders.length : 0),
    merchants: Array.isArray(payload.merchants) ? payload.merchants : [],
    metrics: payload.metrics || {
      totalOrders: 0,
      completedOrders: 0,
      pendingOrders: 0,
      totalValue: 0,
      completionRate: '0.0',
      pendingRate: '0.0',
    },
  };
}

export async function removeOrder(id) {
  const response = await axiosInstance.delete(`/orders/${id}`);
  return response.data?.data ?? response.data;
}
