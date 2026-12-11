import axiosInstance from '../../../api/axiosInstance';

const MERCHANT_CHART_MOCK = {
  today: [
    { name: 'Croma Electronics', sales: 68000, display: '₹68K' },
    { name: 'Ather Energy', sales: 52000, display: '₹52K' },
    { name: 'Apollo Pharmacy', sales: 31000, display: '₹31K' },
    { name: 'Urban Ladder', sales: 21000, display: '₹21K' },
    { name: 'Lenskart India', sales: 13000, display: '₹13K' },
  ],
  week: [
    { name: 'Croma Electronics', sales: 410000, display: '₹4.1L' },
    { name: 'Ather Energy', sales: 320000, display: '₹3.2L' },
    { name: 'Apollo Pharmacy', sales: 215000, display: '₹2.15L' },
    { name: 'Urban Ladder', sales: 165000, display: '₹1.65L' },
    { name: 'Lenskart India', sales: 130000, display: '₹1.3L' },
  ],
  month: [
    { name: 'Croma Electronics', sales: 1280000, display: '₹12.8L' },
    { name: 'Ather Energy', sales: 1040000, display: '₹10.4L' },
    { name: 'Apollo Pharmacy', sales: 860000, display: '₹8.6L' },
    { name: 'Urban Ladder', sales: 690000, display: '₹6.9L' },
    { name: 'Lenskart India', sales: 480000, display: '₹4.8L' },
  ],
  custom: [
    { name: 'Croma Electronics', sales: 740000, display: '₹7.4L' },
    { name: 'Ather Energy', sales: 610000, display: '₹6.1L' },
    { name: 'Apollo Pharmacy', sales: 490000, display: '₹4.9L' },
    { name: 'Urban Ladder', sales: 380000, display: '₹3.8L' },
    { name: 'Lenskart India', sales: 260000, display: '₹2.6L' },
  ],
};

export async function getMerchantChartData(range = 'month', customDates = {}) {
  const key = MERCHANT_CHART_MOCK[range] ? range : 'month';
  try {
    const response = await axiosInstance.get('/dashboard/top-merchants', {
      params: { range: key, ...customDates },
    });
    const payload = response.data?.data ?? response.data;
    if (Array.isArray(payload) && payload.length > 0) return payload;
    return MERCHANT_CHART_MOCK[key];
  } catch {
    return MERCHANT_CHART_MOCK[key];
  }
}
