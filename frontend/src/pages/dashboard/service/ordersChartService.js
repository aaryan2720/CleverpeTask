import axiosInstance from '../../../api/axiosInstance';
import { resolveDashboardDateParams } from '../utils/dateRangeParams';

export async function getOrdersChartData(range = 'month', customDates = {}) {
  const params = resolveDashboardDateParams(range, customDates);
  const response = await axiosInstance.get('/dashboard/orders-over-time', { params });
  const data = response.data?.data ?? response.data;
  return Array.isArray(data?.points) ? data.points : [];
}
