import axiosInstance from '../../../api/axiosInstance';

export const RECENT_ORDERS_MOCK = [
  {
    id: '#CP-89421',
    customer: 'Aarav Sharma',
    merchant: 'Croma Electronics',
    lender: 'Axis Finance',
    date: 'Dec 08, 2026',
    amount: '₹42,990',
    status: 'Completed',
  },
  {
    id: '#CP-89420',
    customer: 'Priya Nair',
    merchant: 'Apollo Pharmacy',
    lender: 'HDFC Credit',
    date: 'Dec 08, 2026',
    amount: '₹18,450',
    status: 'Processing',
  },
  {
    id: '#CP-89419',
    customer: 'Vikramaditya Rao',
    merchant: 'Ather Energy',
    lender: 'Bajaj Finserv',
    date: 'Dec 07, 2026',
    amount: '₹1,14,000',
    status: 'Pending',
  },
  {
    id: '#CP-89418',
    customer: 'Sneha Kulkarni',
    merchant: 'Urban Ladder',
    lender: 'IDFC First',
    date: 'Dec 07, 2026',
    amount: '₹31,200',
    status: 'Completed',
  },
  {
    id: '#CP-89417',
    customer: 'Kabir Malhotra',
    merchant: 'Lenskart India',
    lender: 'Kotak Mahindra',
    date: 'Dec 06, 2026',
    amount: '₹7,800',
    status: 'Cancelled',
  },
  {
    id: '#CP-89416',
    customer: 'Ananya Deshmukh',
    merchant: 'PolicyBazaar Partner',
    lender: 'Tata Capital',
    date: 'Dec 06, 2026',
    amount: '₹24,600',
    status: 'Completed',
  },
];

export async function getRecentOrders(limit = 6, range = 'month', customDates = {}) {
  try {
    const response = await axiosInstance.get('/dashboard/recent-orders', {
      params: { limit, range, ...customDates },
    });
    const payload = response.data?.data ?? response.data;
    if (Array.isArray(payload) && payload.length > 0) return payload;
    return RECENT_ORDERS_MOCK.slice(0, limit);
  } catch {
    return RECENT_ORDERS_MOCK.slice(0, limit);
  }
}
