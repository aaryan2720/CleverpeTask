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
};

export async function getOrdersChartData(range = 'month') {
  const key = ORDERS_CHART_MOCK[range] ? range : 'month';
  try {
    const response = await axiosInstance.get(
      `/dashboard/orders-chart?range=${key}`
    );
    const payload = response.data?.data ?? response.data;
    if (Array.isArray(payload) && payload.length > 0) {
      return payload;
    }
    return ORDERS_CHART_MOCK[key];
  } catch {
    return ORDERS_CHART_MOCK[key];
  }
}
