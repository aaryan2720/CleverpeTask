import axiosInstance from '../../../api/axiosInstance';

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

export async function getRecentOrders(limit = 6) {
  try {
    const response = await axiosInstance.get(
      `/dashboard/recent-orders?limit=${limit}`
    );
    const payload = response.data?.data ?? response.data;
    if (Array.isArray(payload) && payload.length > 0) {
      return payload;
    }
    return RECENT_ORDERS_MOCK.slice(0, limit);
  } catch {
    return RECENT_ORDERS_MOCK.slice(0, limit);
  }
}
