import { getMerchantChartData } from './merchantChartService';
import { getOrdersChartData } from './ordersChartService';
import { getOverviewStats } from './overviewService';
import { getRecentOrders } from './recentOrdersService';
import { getSettlementAndInsights } from './settlementService';

export async function getDashboardStats(range = 'month', customDates = {}) {
  const [stats, ordersOverTime, topMerchants, recentOrders, insights] =
    await Promise.all([
      getOverviewStats(range, customDates),
      getOrdersChartData(range, customDates),
      getMerchantChartData(range, customDates),
      getRecentOrders(6, range, customDates),
      getSettlementAndInsights(range, customDates),
    ]);

  return {
    stats,
    ordersOverTime,
    topMerchants,
    recentOrders,
    lenderMix: insights.lenderMix,
    orderStatus: insights.orderStatus,
    settlementOverview: insights.settlementOverview,
  };
}
