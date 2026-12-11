import axiosInstance from '../../../api/axiosInstance';

const DEFAULT_LENDER_MIX = [
  { name: 'Axis Finance', value: 38, color: '#1E40AF' },
  { name: 'HDFC Credit', value: 28, color: '#2563EB' },
  { name: 'Bajaj Finserv', value: 14, color: '#3B82F6' },
  { name: 'IDFC First', value: 12, color: '#60A5FA' },
  { name: 'Tata Capital & Others', value: 8, color: '#93C5FD' },
];

const INSIGHTS_AND_SETTLEMENT_MOCK = {
  today: {
    lenderMix: DEFAULT_LENDER_MIX,
    orderStatus: [
      { name: 'Completed', count: 365, pct: '75.7%', color: '#15803D' },
      { name: 'Processing', count: 72, pct: '14.9%', color: '#1D4ED8' },
      { name: 'Pending', count: 29, pct: '6.0%', color: '#B45309' },
      { name: 'Cancelled', count: 16, pct: '3.4%', color: '#B91C1C' },
    ],
    settlementOverview: {
      totalSettlements: '₹1.85L',
      completedSettlements: '₹1.52L',
      pendingSettlements: '₹0.31L',
      failedSettlements: '₹0.02L',
    },
  },
  week: {
    lenderMix: DEFAULT_LENDER_MIX,
    orderStatus: [
      { name: 'Completed', count: 2380, pct: '75.8%', color: '#15803D' },
      { name: 'Processing', count: 470, pct: '15.0%', color: '#1D4ED8' },
      { name: 'Pending', count: 185, pct: '5.9%', color: '#B45309' },
      { name: 'Cancelled', count: 105, pct: '3.3%', color: '#B91C1C' },
    ],
    settlementOverview: {
      totalSettlements: '₹12.40L',
      completedSettlements: '₹10.65L',
      pendingSettlements: '₹1.62L',
      failedSettlements: '₹0.13L',
    },
  },
  month: {
    lenderMix: DEFAULT_LENDER_MIX,
    orderStatus: [
      { name: 'Completed', count: 9528, pct: '74.2%', color: '#15803D' },
      { name: 'Processing', count: 1862, pct: '14.5%', color: '#1D4ED8' },
      { name: 'Pending', count: 1001, pct: '7.8%', color: '#B45309' },
      { name: 'Cancelled', count: 449, pct: '3.5%', color: '#B91C1C' },
    ],
    settlementOverview: {
      totalSettlements: '₹48.60L',
      completedSettlements: '₹41.85L',
      pendingSettlements: '₹6.42L',
      failedSettlements: '₹0.33L',
    },
  },
  custom: {
    lenderMix: DEFAULT_LENDER_MIX,
    orderStatus: [
      { name: 'Completed', count: 4815, pct: '75.0%', color: '#15803D' },
      { name: 'Processing', count: 930, pct: '14.5%', color: '#1D4ED8' },
      { name: 'Pending', count: 465, pct: '7.2%', color: '#B45309' },
      { name: 'Cancelled', count: 210, pct: '3.3%', color: '#B91C1C' },
    ],
    settlementOverview: {
      totalSettlements: '₹24.80L',
      completedSettlements: '₹21.35L',
      pendingSettlements: '₹3.28L',
      failedSettlements: '₹0.17L',
    },
  },
};

export async function getSettlementAndInsights(range = 'month', customDates = {}) {
  const key = INSIGHTS_AND_SETTLEMENT_MOCK[range] ? range : 'month';
  try {
    const response = await axiosInstance.get('/dashboard/settlements', {
      params: { range: key, ...customDates },
    });
    const payload = response.data?.data ?? response.data;
    if (payload?.settlementOverview) return payload;
    return INSIGHTS_AND_SETTLEMENT_MOCK[key];
  } catch {
    return INSIGHTS_AND_SETTLEMENT_MOCK[key];
  }
}
