import axiosInstance from '../../../api/axiosInstance';
import { resolveDashboardDateParams } from '../utils/dateRangeParams';

export async function getMerchantChartData(range = 'month', customDates = {}) {
  const params = resolveDashboardDateParams(range, customDates);
  const response = await axiosInstance.get('/dashboard/top-merchants', { params });
  const data = response.data?.data ?? response.data;
  return Array.isArray(data) ? data : [];
}
