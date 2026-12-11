import axiosInstance from '../../../api/axiosInstance';

const ORDERS_CHART_MOCK = {
  today: [
    { label: '09 AM', orders: 45 },
    { label: '11 AM', orders: 92 },
    { label: '01 PM', orders: 130 },
    { label: '03 PM', orders: 185 },
    { label: '05 PM', orders: 290 },
    { label: '07 PM', orders: 410 },
    { label: '09 PM', orders: 482 },
  ],
  week: [
    { label: 'Mon', orders: 380 },
    { label: 'Tue', orders: 420 },
    { label: 'Wed', orders: 465 },
    { label: 'Thu', orders: 410 },
    { label: 'Fri', orders: 510 },
    { label: 'Sat', orders: 495 },
    { label: 'Sun', orders: 460 },
  ],
  month: [
    { label: 'Nov 10', orders: 1450 },
    { label: 'Nov 15', orders: 1780 },
    { label: 'Nov 20', orders: 1620 },
    { label: 'Nov 25', orders: 2050 },
    { label: 'Nov 30', orders: 2290 },
    { label: 'Dec 04', orders: 1980 },
    { label: 'Dec 08', orders: 2240 },
  ],
  custom: [
    { label: 'Period 1', orders: 820 },
    { label: 'Period 2', orders: 1040 },
    { label: 'Period 3', orders: 960 },
    { label: 'Period 4', orders: 1210 },
    { label: 'Period 5', orders: 1380 },
    { label: 'Period 6', orders: 1490 },
  ],
};

function buildCustomPoints(startDate, endDate) {
  if (!startDate || !endDate) return ORDERS_CHART_MOCK.custom;
  const startMs = Date.parse(startDate);
  const endMs = Date.parse(endDate);
  if (Number.isNaN(startMs) || Number.isNaN(endMs) || endMs < startMs) {
    return ORDERS_CHART_MOCK.custom;
  }
  const baseValues = [780, 940, 890, 1120, 1260, 1430];
  return baseValues.map((orders, idx) => {
    const ratio = idx / (baseValues.length - 1);
    const pointDate = new Date(startMs + (endMs - startMs) * ratio);
    const label = pointDate.toLocaleDateString('en-US', {
      month: 'short',
      day: '2-digit',
    });
    return { label, orders };
  });
}

export async function getOrdersChartData(range = 'month', customDates = {}) {
  const key = ORDERS_CHART_MOCK[range] ? range : 'month';
  try {
    const response = await axiosInstance.get('/dashboard/orders-chart', {
      params: { range: key, ...customDates },
    });
    const payload = response.data?.data ?? response.data;
    if (Array.isArray(payload) && payload.length > 0) return payload;
    if (key === 'custom') {
      return buildCustomPoints(customDates.startDate, customDates.endDate);
    }
    return ORDERS_CHART_MOCK[key];
  } catch {
    if (key === 'custom') {
      return buildCustomPoints(customDates.startDate, customDates.endDate);
    }
    return ORDERS_CHART_MOCK[key];
  }
}
