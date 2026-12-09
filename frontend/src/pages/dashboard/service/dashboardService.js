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
      { name: 'No Cost EMI', value: 44, color: '#2563EB' },
      { name: 'Buy Now Pay Later (BNPL)', value: 28, color: '#3B82F6' },
      { name: 'Insurance Financing', value: 13, color: '#60A5FA' },
      { name: 'EV Financing', value: 10, color: '#93C5FD' },
      { name: 'Healthcare Financing', value: 5, color: '#BFDBFE' },
    ],
    orderStatus: [
      { name: 'Completed', count: 365, pct: '75.7%', color: '#16A34A' },
      { name: 'Processing', count: 72, pct: '14.9%', color: '#2563EB' },
      { name: 'Pending', count: 29, pct: '6.0%', color: '#F59E0B' },
      { name: 'Cancelled', count: 16, pct: '3.4%', color: '#EF4444' },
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
      { name: 'No Cost EMI', value: 42, color: '#2563EB' },
      { name: 'Buy Now Pay Later (BNPL)', value: 30, color: '#3B82F6' },
      { name: 'Insurance Financing', value: 13, color: '#60A5FA' },
      { name: 'EV Financing', value: 10, color: '#93C5FD' },
      { name: 'Healthcare Financing', value: 5, color: '#BFDBFE' },
    ],
    orderStatus: [
      { name: 'Completed', count: 2380, pct: '75.8%', color: '#16A34A' },
      { name: 'Processing', count: 470, pct: '15.0%', color: '#2563EB' },
      { name: 'Pending', count: 185, pct: '5.9%', color: '#F59E0B' },
      { name: 'Cancelled', count: 105, pct: '3.3%', color: '#EF4444' },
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
      totalOrderValue: { value: '₹48.6L', change: '+16.2%' },
      totalMerchants: { value: '328', change: '+8.1%' },
      totalCustomers: { value: '18,250', change: '+14.8%' },
    },
    ordersOverTime: [
      { label: 'Dec 01', orders: 1450 },
      { label: 'Dec 05', orders: 1780 },
      { label: 'Dec 10', orders: 1620 },
      { label: 'Dec 15', orders: 2150 },
      { label: 'Dec 20', orders: 2490 },
      { label: 'Dec 25', orders: 2080 },
      { label: 'Dec 30', orders: 2420 },
    ],
    topMerchants: [
      { name: 'Croma Electronics', sales: 1420000, display: '₹14.2L' },
      { name: 'Ather Energy', sales: 1180000, display: '₹11.8L' },
      { name: 'Apollo Pharmacy', sales: 840000, display: '₹8.4L' },
      { name: 'Urban Ladder', sales: 690000, display: '₹6.9L' },
      { name: 'Lenskart India', sales: 430000, display: '₹4.3L' },
    ],
    productMix: [
      { name: 'No Cost EMI', value: 44, color: '#2563EB' },
      { name: 'Buy Now Pay Later (BNPL)', value: 28, color: '#3B82F6' },
      { name: 'Insurance Financing', value: 13, color: '#60A5FA' },
      { name: 'EV Financing', value: 10, color: '#93C5FD' },
      { name: 'Healthcare Financing', value: 5, color: '#BFDBFE' },
    ],
    orderStatus: [
      { name: 'Completed', count: 9720, pct: '75.7%', color: '#16A34A' },
      { name: 'Processing', count: 1920, pct: '14.9%', color: '#2563EB' },
      { name: 'Pending', count: 760, pct: '5.9%', color: '#F59E0B' },
      { name: 'Cancelled', count: 440, pct: '3.5%', color: '#EF4444' },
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
  { id: 'ORD-98432', customer: 'Aarav Sharma', merchant: 'Croma Electronics', date: 'Dec 30, 2026', amount: '₹42,990', status: 'Completed' },
  { id: 'ORD-98431', customer: 'Priya Nair', merchant: 'Apollo Pharmacy', date: 'Dec 30, 2026', amount: '₹18,450', status: 'Processing' },
  { id: 'ORD-98430', customer: 'Vikramaditya Rao', merchant: 'Ather Energy', date: 'Dec 29, 2026', amount: '₹1,12,000', status: 'Pending' },
  { id: 'ORD-98429', customer: 'Sneha Kulkarni', merchant: 'Urban Ladder', date: 'Dec 29, 2026', amount: '₹31,200', status: 'Completed' },
  { id: 'ORD-98428', customer: 'Kabir Malhotra', merchant: 'Lenskart India', date: 'Dec 28, 2026', amount: '₹7,800', status: 'Cancelled' },
  { id: 'ORD-98427', customer: 'Ananya Deshmukh', merchant: 'PolicyBazaar Partner', date: 'Dec 28, 2026', amount: '₹24,600', status: 'Completed' },
];

export const getDashboardStats = async (range = 'month') => {
  try {
    const response = await axiosInstance.get(`/dashboard?range=${range}`);
    return response.data;
  } catch {
    return MOCK_DASHBOARD_DATA[range] || MOCK_DASHBOARD_DATA.month;
  }
};
