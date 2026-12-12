import axiosInstance from '../../../api/axiosInstance';
import {
  formatRupeesCompact,
  resolveDashboardDateParams,
} from '../utils/dateRangeParams';

export async function getSettlementAndInsights(range = 'month', customDates = {}) {
  const params = resolveDashboardDateParams(range, customDates);

  const [settlementRes, lenderRes, statusRes] = await Promise.all([
    axiosInstance.get('/dashboard/settlement-overview', { params }),
    axiosInstance.get('/dashboard/lender-finance-mix', { params }),
    axiosInstance.get('/dashboard/order-status-distribution', { params }),
  ]);

  const settlementData = settlementRes.data?.data ?? settlementRes.data ?? {};
  const lenderData = lenderRes.data?.data ?? lenderRes.data ?? {};
  const statusData = statusRes.data?.data ?? statusRes.data ?? {};

  return {
    lenderMix: Array.isArray(lenderData.lenderMix) ? lenderData.lenderMix : [],
    orderStatus: Array.isArray(statusData.distribution) ? statusData.distribution : [],
    settlementOverview: {
      totalSettlements: formatRupeesCompact(settlementData.totalSettlements || 0),
      completedSettlements: formatRupeesCompact(settlementData.completedSettlements || 0),
      pendingSettlements: formatRupeesCompact(settlementData.pendingSettlements || 0),
      failedSettlements: formatRupeesCompact(settlementData.failedSettlements || 0),
    },
  };
}
