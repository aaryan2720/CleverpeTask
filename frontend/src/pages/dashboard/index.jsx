import { useMemo, useState } from 'react';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import DashboardHeader from './components/DashboardHeader';
import LenderFinancingMixCard from './components/LenderFinancingMixCard';
import OrdersOverTimeCard from './components/OrdersOverTimeCard';
import OrderStatusDistributionCard from './components/OrderStatusDistributionCard';
import OverviewStatsGrid from './components/OverviewStatsGrid';
import RecentOrdersCard from './components/RecentOrdersCard';
import SettlementOverviewCard from './components/SettlementOverviewCard';
import TopMerchantsCard from './components/TopMerchantsCard';
import { getMerchantChartData } from './service/merchantChartService';
import { getOrdersChartData } from './service/ordersChartService';
import { getOverviewStats } from './service/overviewService';
import { getRecentOrders } from './service/recentOrdersService';
import { getSettlementAndInsights } from './service/settlementService';

const RANGE_LABELS = { today: 'Today', week: 'This Week', month: 'This Month' };

export default function Dashboard() {
  const [dateRange, setDateRange] = useState('month');
  const [customDates, setCustomDates] = useState({ startDate: '2026-11-10', endDate: '2026-12-10' });

  const rangeLabel = useMemo(() => {
    if (dateRange !== 'custom') return RANGE_LABELS[dateRange] || 'This Month';
    return `${customDates.startDate} – ${customDates.endDate}`;
  }, [dateRange, customDates]);

  const params = dateRange === 'custom' ? customDates : {};

  const overviewQuery = useQuery({
    queryKey: ['dashboard', 'overview', dateRange, params],
    queryFn: () => getOverviewStats(dateRange, params),
    placeholderData: keepPreviousData,
  });
  const ordersChartQuery = useQuery({
    queryKey: ['dashboard', 'ordersChart', dateRange, params],
    queryFn: () => getOrdersChartData(dateRange, params),
    placeholderData: keepPreviousData,
  });
  const merchantsChartQuery = useQuery({
    queryKey: ['dashboard', 'merchantChart', dateRange, params],
    queryFn: () => getMerchantChartData(dateRange, params),
    placeholderData: keepPreviousData,
  });
  const recentOrdersQuery = useQuery({
    queryKey: ['dashboard', 'recentOrders', dateRange, params],
    queryFn: () => getRecentOrders(6, dateRange, params),
    placeholderData: keepPreviousData,
  });
  const insightsQuery = useQuery({
    queryKey: ['dashboard', 'settlements', dateRange, params],
    queryFn: () => getSettlementAndInsights(dateRange, params),
    placeholderData: keepPreviousData,
  });

  const orderStatus = insightsQuery.data?.orderStatus || [];
  const totalOrdersCount =
    overviewQuery.data?.totalOrders?.value ??
    orderStatus.reduce((acc, item) => acc + (item.count || 0), 0).toLocaleString('en-IN');

  return (
    <div className="space-y-6">
      <DashboardHeader
        dateRange={dateRange} rangeLabel={rangeLabel} customDates={customDates}
        onSelectPreset={setDateRange}
        onApplyCustomRange={(dates) => { setCustomDates(dates); setDateRange('custom'); }}
      />
      <OverviewStatsGrid stats={overviewQuery.data} isLoading={overviewQuery.isLoading} />
      <SettlementOverviewCard
        settlementOverview={insightsQuery.data?.settlementOverview} rangeLabel={rangeLabel}
        isLoading={insightsQuery.isLoading}
      />
      <section aria-label="Sales charts" className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <OrdersOverTimeCard
          ordersOverTime={ordersChartQuery.data || []} rangeLabel={rangeLabel}
          isLoading={ordersChartQuery.isLoading} className="lg:col-span-2"
        />
        <TopMerchantsCard
          topMerchants={merchantsChartQuery.data || []} isLoading={merchantsChartQuery.isLoading}
        />
      </section>
      <section aria-label="Financing insights" className="space-y-4">
        <h2 className="text-[18px] font-semibold tracking-[-0.015em] text-[#0F172A]">Financing Insights</h2>
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <LenderFinancingMixCard
            lenderMix={insightsQuery.data?.lenderMix || []} isLoading={insightsQuery.isLoading}
          />
          <OrderStatusDistributionCard
            orderStatus={orderStatus} totalOrdersCount={totalOrdersCount} isLoading={insightsQuery.isLoading}
          />
        </div>
      </section>
      <RecentOrdersCard orders={recentOrdersQuery.data || []} isLoading={recentOrdersQuery.isLoading} />
    </div>
  );
}
