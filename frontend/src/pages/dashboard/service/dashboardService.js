import axiosInstance from '../../../api/axiosInstance';

const MOCK_DASHBOARD_DATA = {
  today: {
    stats: {
      totalOrders: { value: '482', change: '+8.4%' },
      totalOrderValue: { value: '₹1.85L', change: '+11.2%' },
      totalMerchants: { value: '328', change: '+1.5%' },
      totalCustomers: { value: '18,250', change: '+4.8%' },
    },
    ordersOverTime: [
      { label: '09 AM', orders: 45 },
      { label: '11 AM', orders: 92 },
      { label: '01 PM', orders: 130 },
      { label: '03 PM', orders: 185 },
      { label: '05 PM', orders: 290 },
      { label: '07 PM', orders: 410 },
      { label: '09 PM', orders: 482 },
    ],
    topMerchants: [
      { name: 'Croma Electronics', sales: 68000, display: '₹68K' },
      { name: 'Ather Energy', sales: 52000, display: '₹52K' },
      { name: 'Apollo Pharmacy', sales: 31000, display: '₹31K' },
      { name: 'Urban Ladder', sales: 21000, display: '₹21K' },
      { name: 'Lenskart India', sales: 13000, display: '₹13K' },
    ],
    productMix: [
      { name: 'No Cost EMI', value: 44, color: '#1E40AF' },
      { name: 'Buy Now Pay Later (BNPL)', value: 28, color: '#2563EB' },
      { name: 'Insurance Financing', value: 13, color: '#3B82F6' },
      { name: 'EV Financing', value: 10, color: '#60A5FA' },
      { name: 'Healthcare Financing', value: 5, color: '#93C5FD' },
    ],
    orderStatus: [
      { name: 'Completed', count: 365, pct: '75.7%', color: '#15803D' },
      { name: 'Processing', count: 72, pct: '14.9%', color: '#1D4ED8' },
      { name: 'Pending', count: 29, pct: '6.0%', color: '#B45309' },
      { name: 'Cancelled', count: 16, pct: '3.4%', color: '#B91C1C' },
    ],
    settlementOverview: {
      pendingSettlement: '₹1.12L',
      completedSettlements: '₹1.68L',
      settledMerchants: '142 / 328',
      totalTransactions: '482',
    },
  },
  week: {
    stats: {
      totalOrders: { value: '3,140', change: '+10.1%' },
      totalOrderValue: { value: '₹12.4L', change: '+14.6%' },
      totalMerchants: { value: '328', change: '+4.2%' },
      totalCustomers: { value: '18,250', change: '+9.5%' },
    },
    ordersOverTime: [
      { label: 'Mon', orders: 380 },
      { label: 'Tue', orders: 420 },
      { label: 'Wed', orders: 465 },
      { label: 'Thu', orders: 410 },
      { label: 'Fri', orders: 510 },
      { label: 'Sat', orders: 495 },
      { label: 'Sun', orders: 460 },
    ],
    topMerchants: [
      { name: 'Croma Electronics', sales: 410000, display: '₹4.1L' },
      { name: 'Ather Energy', sales: 320000, display: '₹3.2L' },
      { name: 'Apollo Pharmacy', sales: 215000, display: '₹2.15L' },
      { name: 'Urban Ladder', sales: 165000, display: '₹1.65L' },
      { name: 'Lenskart India', sales: 130000, display: '₹1.3L' },
    ],
    productMix: [
      { name: 'No Cost EMI', value: 42, color: '#1E40AF' },
      { name: 'Buy Now Pay Later (BNPL)', value: 30, color: '#2563EB' },
      { name: 'Insurance Financing', value: 13, color: '#3B82F6' },
      { name: 'EV Financing', value: 10, color: '#60A5FA' },
      { name: 'Healthcare Financing', value: 5, color: '#93C5FD' },
    ],
    orderStatus: [
      { name: 'Completed', count: 2380, pct: '75.8%', color: '#15803D' },
      { name: 'Processing', count: 470, pct: '15.0%', color: '#1D4ED8' },
      { name: 'Pending', count: 185, pct: '5.9%', color: '#B45309' },
      { name: 'Cancelled', count: 105, pct: '3.3%', color: '#B91C1C' },
    ],
    settlementOverview: {
      pendingSettlement: '₹2.85L',
      completedSettlements: '₹11.4L',
      settledMerchants: '264 / 328',
      totalTransactions: '3,140',
    },
  },
  month: {
    stats: {
      totalOrders: { value: '12,840', change: '+12.4%' },
      totalOrderValue: { value: '₹48.6L', change: '+18.2%' },
      totalMerchants: { value: '328', change: '+6.5%' },
      totalCustomers: { value: '18,250', change: '+14.8%' },
    },
    ordersOverTime: [
      { label: 'Nov 10', orders: 1450 },
      { label: 'Nov 15', orders: 1780 },
      { label: 'Nov 20', orders: 1620 },
      { label: 'Nov 25', orders: 2050 },
      { label: 'Nov 30', orders: 2290 },
      { label: 'Dec 04', orders: 1980 },
      { label: 'Dec 08', orders: 2240 },
    ],
    topMerchants: [
      { name: 'Croma Electronics', sales: 1280000, display: '₹12.8L' },
      { name: 'Ather Energy', sales: 1040000, display: '₹10.4L' },
      { name: 'Apollo Pharmacy', sales: 860000, display: '₹8.6L' },
      { name: 'Urban Ladder', sales: 690000, display: '₹6.9L' },
      { name: 'Lenskart India', sales: 480000, display: '₹4.8L' },
    ],
    productMix: [
      { name: 'No Cost EMI', value: 38, color: '#1E40AF' },
      { name: 'Buy Now Pay Later (BNPL)', value: 28, color: '#2563EB' },
      { name: 'Insurance Financing', value: 14, color: '#3B82F6' },
      { name: 'EV Financing', value: 12, color: '#60A5FA' },
      { name: 'Healthcare Financing', value: 8, color: '#93C5FD' },
    ],
    orderStatus: [
      { name: 'Completed', count: 9528, pct: '74.2%', color: '#15803D' },
      { name: 'Processing', count: 1862, pct: '14.5%', color: '#1D4ED8' },
      { name: 'Pending', count: 1001, pct: '7.8%', color: '#B45309' },
      { name: 'Cancelled', count: 449, pct: '3.5%', color: '#B91C1C' },
    ],
    settlementOverview: {
      pendingSettlement: '₹6.42L',
      completedSettlements: '₹41.85L',
      settledMerchants: '312 / 328',
      totalTransactions: '1,420',
    },
  },
};

export const RECENT_ORDERS_MOCK = [
  {
    id: '#CP-89421',
    customer: 'Aarav Sharma',
    merchant: 'Croma Electronics',
    date: 'Dec 08, 2026',
    amount: '₹42,990',
    status: 'Completed',
  },
  {
    id: '#CP-89420',
    customer: 'Priya Nair',
    merchant: 'Apollo Pharmacy',
    date: 'Dec 08, 2026',
    amount: '₹18,450',
    status: 'Processing',
  },
  {
    id: '#CP-89419',
    customer: 'Vikramaditya Rao',
    merchant: 'Ather Energy',
    date: 'Dec 07, 2026',
    amount: '₹1,14,000',
    status: 'Pending',
  },
  {
    id: '#CP-89418',
    customer: 'Sneha Kulkarni',
    merchant: 'Urban Ladder',
    date: 'Dec 07, 2026',
    amount: '₹31,200',
    status: 'Completed',
  },
  {
    id: '#CP-89417',
    customer: 'Kabir Malhotra',
    merchant: 'Lenskart India',
    date: 'Dec 06, 2026',
    amount: '₹7,800',
    status: 'Cancelled',
  },
  {
    id: '#CP-89416',
    customer: 'Ananya Deshmukh',
    merchant: 'PolicyBazaar Partner',
    date: 'Dec 06, 2026',
    amount: '₹24,600',
    status: 'Completed',
  },
];

function normalizeRange(range) {
  const key = String(range || 'month').toLowerCase();
  if (key === 'today') return 'today';
  if (key === 'week' || key === 'this week') return 'week';
  return 'month';
}

export const getDashboardStats = async (range = 'month') => {
  const normalizedRange = normalizeRange(range);
  try {
    const response = await axiosInstance.get(
      `/dashboard?range=${normalizedRange}`
    );
    const payload = response.data?.data ?? response.data;
    if (payload?.stats) {
      return payload;
    }
    return MOCK_DASHBOARD_DATA[normalizedRange] || MOCK_DASHBOARD_DATA.month;
  } catch {
    return MOCK_DASHBOARD_DATA[normalizedRange] || MOCK_DASHBOARD_DATA.month;
  }
};
