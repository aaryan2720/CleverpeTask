import {
  getOrdersStore,
  deleteOrderFromStore,
} from '../../getAllOrders/service/ordersMockData';

const REFERENCE_DATE = new Date('2026-12-10T23:59:59');

function matchesTimeRange(orderDateStr, timeRange, customStart, customEnd) {
  if (!timeRange || timeRange === 'All Time') return true;
  if (timeRange === 'Custom') {
    if (customStart && orderDateStr < customStart) return false;
    if (customEnd && orderDateStr > customEnd) return false;
    return true;
  }
  const orderDate = new Date(`${orderDateStr}T00:00:00`);
  const diffDays = (REFERENCE_DATE - orderDate) / (1000 * 60 * 60 * 24);
  if (timeRange === 'Today') return diffDays <= 1;
  if (timeRange === 'This Week' || timeRange === 'Last 7 Days') return diffDays <= 7;
  if (timeRange === 'This Month' || timeRange === 'Last 30 Days') return diffDays <= 30;
  return true;
}

export function fetchOrders({
  search = '',
  orderId = '',
  status = 'All Status',
  merchant = 'All Merchants',
  timeRange = 'All Time',
  customStart = '',
  customEnd = '',
} = {}) {
  const all = getOrdersStore();
  const q = search.trim().toLowerCase();
  const idQ = orderId.trim().toLowerCase().replace(/^#/, '').replace(/^tb-/, 'cp-');

  const filtered = all.filter((order) => {
    if (q) {
      const displayId = order.orderId.replace(/^CP-/i, 'TB-');
      const hay = `${order.orderId} ${displayId} ${order.customerName} ${order.merchantName} ${order.lenderName} ${order.productName || ''}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    if (idQ && !order.orderId.toLowerCase().includes(idQ)) return false;
    if (status !== 'All Status' && status !== 'All Statuses' && order.orderStatus !== status) {
      return false;
    }
    if (merchant !== 'All Merchants' && order.merchantName !== merchant) return false;
    if (!matchesTimeRange(order.orderDate, timeRange, customStart, customEnd)) return false;
    return true;
  });

  const merchants = Array.from(new Set(all.map((o) => o.merchantName))).sort();
  const totalOrders = all.length;
  const completedOrders = all.filter((o) => o.orderStatus === 'Completed').length;
  const pendingOrders = all.filter((o) => o.orderStatus === 'Pending').length;
  const totalValue = all.reduce((sum, o) => sum + o.orderAmount, 0);

  return {
    orders: filtered,
    merchants,
    metrics: {
      totalOrders,
      completedOrders,
      pendingOrders,
      totalValue,
      completionRate: totalOrders ? ((completedOrders / totalOrders) * 100).toFixed(1) : '0.0',
      pendingRate: totalOrders ? ((pendingOrders / totalOrders) * 100).toFixed(1) : '0.0',
    },
  };
}

export function removeOrder(id) {
  return deleteOrderFromStore(id);
}
