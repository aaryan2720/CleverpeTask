import axiosInstance from '../../../api/axiosInstance';

const INSIGHTS_AND_SETTLEMENT_MOCK = {
  today: {
    lenderMix: [
      { name: 'Axis Finance', value: 38, color: '#1E40AF' },
      { name: 'HDFC Credit', value: 28, color: '#2563EB' },
      { name: 'Bajaj Finserv', value: 14, color: '#3B82F6' },
      { name: 'IDFC First', value: 12, color: '#60A5FA' },
      { name: 'Tata Capital & Others', value: 8, color: '#93C5FD' },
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
    lenderMix: [
      { name: 'Axis Finance', value: 38, color: '#1E40AF' },
      { name: 'HDFC Credit', value: 28, color: '#2563EB' },
      { name: 'Bajaj Finserv', value: 14, color: '#3B82F6' },
      { name: 'IDFC First', value: 12, color: '#60A5FA' },
      { name: 'Tata Capital & Others', value: 8, color: '#93C5FD' },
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
    lenderMix: [
      { name: 'Axis Finance', value: 38, color: '#1E40AF' },
      { name: 'HDFC Credit', value: 28, color: '#2563EB' },
      { name: 'Bajaj Finserv', value: 14, color: '#3B82F6' },
      { name: 'IDFC First', value: 12, color: '#60A5FA' },
      { name: 'Tata Capital & Others', value: 8, color: '#93C5FD' },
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

export async function getSettlementAndInsights(range = 'month') {
  const key = INSIGHTS_AND_SETTLEMENT_MOCK[range] ? range : 'month';
  try {
    const response = await axiosInstance.get(
      `/dashboard/settlements?range=${key}`
    );
    const payload = response.data?.data ?? response.data;
    if (payload?.settlementOverview) {
      return payload;
    }
    return INSIGHTS_AND_SETTLEMENT_MOCK[key];
  } catch {
    return INSIGHTS_AND_SETTLEMENT_MOCK[key];
  }
}
