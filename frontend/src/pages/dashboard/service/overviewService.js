import axiosInstance from '../../../api/axiosInstance';
import {
  formatRupeesCompact,
  formatSignedPercent,
  resolveDashboardDateParams,
} from '../utils/dateRangeParams';

export async function getOverviewStats(range = 'month', customDates = {}) {
  const params = resolveDashboardDateParams(range, customDates);
  const response = await axiosInstance.get('/dashboard/kpi-metrics', { params });
  const data = response.data?.data ?? response.data;

  return {
    totalOrders: {
      value: Number(data?.totalOrders || 0).toLocaleString('en-IN'),
      change: formatSignedPercent(data?.totalOrderChange),
    },
    totalOrderValue: {
      value: formatRupeesCompact(data?.totalOrderValue || 0),
      change: formatSignedPercent(data?.totalOrderValueChange),
    },
    totalMerchants: {
      value: Number(data?.totalMerchant || 0).toLocaleString('en-IN'),
      change: formatSignedPercent(data?.totalMerchantChange),
    },
    totalCustomers: {
      value: Number(data?.totalCustomer || 0).toLocaleString('en-IN'),
      change: formatSignedPercent(data?.totalCustomerChange),
    },
  };
}
