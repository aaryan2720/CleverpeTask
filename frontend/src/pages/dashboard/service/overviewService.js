import axiosInstance from '../../../api/axiosInstance';

const OVERVIEW_MOCK = {
  today: {
    totalOrders: { value: '482', change: '+8.4%' },
    totalOrderValue: { value: '₹1.85L', change: '+11.2%' },
    totalMerchants: { value: '328', change: '+1.5%' },
    totalCustomers: { value: '18,250', change: '+4.8%' },
  },
  week: {
    totalOrders: { value: '3,140', change: '+10.1%' },
    totalOrderValue: { value: '₹12.4L', change: '+14.6%' },
    totalMerchants: { value: '328', change: '+4.2%' },
    totalCustomers: { value: '18,250', change: '+9.5%' },
  },
  month: {
    totalOrders: { value: '12,840', change: '+12.4%' },
    totalOrderValue: { value: '₹48.6L', change: '+18.2%' },
    totalMerchants: { value: '328', change: '+6.5%' },
    totalCustomers: { value: '18,250', change: '+14.8%' },
  },
};

export async function getOverviewStats(range = 'month') {
  const key = OVERVIEW_MOCK[range] ? range : 'month';
  try {
    const response = await axiosInstance.get(`/dashboard/overview?range=${key}`);
    const payload = response.data?.data ?? response.data;
    if (payload?.totalOrders) {
      return payload;
    }
    return OVERVIEW_MOCK[key];
  } catch {
    return OVERVIEW_MOCK[key];
  }
}
