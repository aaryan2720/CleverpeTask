import { getMerchantChartData } from './merchantChartService';
import { getOrdersChartData } from './ordersChartService';
import { getOverviewStats } from './overviewService';
import { getRecentOrders, RECENT_ORDERS_MOCK } from './recentOrdersService';
import { getSettlementAndInsights } from './settlementService';

export { RECENT_ORDERS_MOCK };

export async function getDashboardStats(range = 'month') {
  const [stats, ordersOverTime, topMerchants, recentOrders, insights] =
    await Promise.all([
      getOverviewStats(range),
      getOrdersChartData(range),
      getMerchantChartData(range),
      getRecentOrders(6),
      getSettlementAndInsights(range),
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
