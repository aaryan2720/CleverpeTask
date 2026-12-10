import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import {
  ArrowRight,
  Calendar,
  Check,
  ChevronDown,
  IndianRupee,
  ShoppingBag,
  Store,
  Users,
} from 'lucide-react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { getMerchantChartData } from './service/merchantChartService';
import { getOrdersChartData } from './service/ordersChartService';
import { getOverviewStats } from './service/overviewService';
import { getRecentOrders } from './service/recentOrdersService';
import { getSettlementAndInsights } from './service/settlementService';

const DATE_RANGE_OPTIONS = [
  { value: 'today', label: 'Today' },
  { value: 'week', label: 'This Week' },
  { value: 'month', label: 'This Month' },
];

const KPI_CARD_CONFIG = [
  { key: 'totalOrders', label: 'Total Orders', icon: ShoppingBag },
  { key: 'totalOrderValue', label: 'Total Order Value', icon: IndianRupee },
  { key: 'totalMerchants', label: 'Total Merchants', icon: Store },
  { key: 'totalCustomers', label: 'Total Customers', icon: Users },
];

const MERCHANT_BAR_COLORS = [
  '#1D4ED8',
  '#2563EB',
  '#3B82F6',
  '#60A5FA',
  '#93C5FD',
];

const ORDER_STATUS_STYLES = {
  Completed: {
    pill: 'bg-[#DCFCE7] text-[#166534]',
    dot: 'bg-[#15803D]',
  },
  Processing: {
    pill: 'bg-[#DBEAFE] text-[#1E40AF]',
    dot: 'bg-[#1D4ED8]',
  },
  Pending: {
    pill: 'bg-[#FEF3C7] text-[#92400E]',
    dot: 'bg-[#B45309]',
  },
  Cancelled: {
    pill: 'bg-[#FEE2E2] text-[#991B1B]',
    dot: 'bg-[#B91C1C]',
  },
};

function OrdersTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;

  return (
    <div className="rounded-lg border border-[#E2E8F0] bg-[#FFFFFF] px-3 py-2 shadow-[0_4px_12px_rgba(15,23,42,0.08)]">
      <p className="text-[11px] font-medium text-[#64748B]">{label}</p>
      <p className="mt-0.5 text-[13px] font-semibold text-[#0F172A] tabular-nums">
        {Number(payload[0].value).toLocaleString('en-IN')} orders
      </p>
    </div>
  );
}

function DonutTooltip({ active, payload, suffix = '' }) {
  if (!active || !payload?.length) return null;

  const entry = payload[0];
  return (
    <div className="rounded-lg border border-[#E2E8F0] bg-[#FFFFFF] px-3 py-2 shadow-[0_4px_12px_rgba(15,23,42,0.08)]">
      <p className="text-[11px] font-medium text-[#64748B]">{entry.name}</p>
      <p className="mt-0.5 text-[13px] font-semibold text-[#0F172A] tabular-nums">
        {Number(entry.value).toLocaleString('en-IN')}
        {suffix}
      </p>
    </div>
  );
}

export default function Dashboard() {
  const [dateRange, setDateRange] = useState('month');
  const [filterOpen, setFilterOpen] = useState(false);
  const filterRef = useRef(null);

  const selectedOption =
    DATE_RANGE_OPTIONS.find((opt) => opt.value === dateRange) ||
    DATE_RANGE_OPTIONS[2];

  const { data: stats, isLoading: isOverviewLoading } = useQuery({
    queryKey: ['dashboard', 'overview', dateRange],
    queryFn: () => getOverviewStats(dateRange),
    placeholderData: keepPreviousData,
  });

  const { data: ordersOverTime = [], isLoading: isOrdersChartLoading } =
    useQuery({
      queryKey: ['dashboard', 'ordersChart', dateRange],
      queryFn: () => getOrdersChartData(dateRange),
      placeholderData: keepPreviousData,
    });

  const { data: merchantsData = [], isLoading: isMerchantsLoading } = useQuery({
    queryKey: ['dashboard', 'merchantChart', dateRange],
    queryFn: () => getMerchantChartData(dateRange),
    placeholderData: keepPreviousData,
  });

  const { data: recentOrders = [] } = useQuery({
    queryKey: ['dashboard', 'recentOrders'],
    queryFn: () => getRecentOrders(6),
    placeholderData: keepPreviousData,
  });

  const { data: insightsData, isLoading: isInsightsLoading } = useQuery({
    queryKey: ['dashboard', 'settlements', dateRange],
    queryFn: () => getSettlementAndInsights(dateRange),
    placeholderData: keepPreviousData,
  });

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (filterRef.current && !filterRef.current.contains(event.target)) {
        setFilterOpen(false);
      }
    };

    const handleEscape = (event) => {
      if (event.key === 'Escape') {
        setFilterOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, []);

  const topMerchants = merchantsData.slice(0, 5);
  const maxMerchantSales = Math.max(
    ...topMerchants.map((merchant) => merchant.sales || 0),
    1
  );
  const lenderMix = insightsData?.lenderMix || [];
  const orderStatus = insightsData?.orderStatus || [];
  const totalOrdersCount =
    stats?.totalOrders?.value ??
    orderStatus
      .reduce((acc, item) => acc + (item.count || 0), 0)
      .toLocaleString('en-IN');
  const settlementOverview = insightsData?.settlementOverview;

  return (
    <div className="space-y-6">
      {/* Greeting Header & Interactive Date Filter */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-[24px] leading-[30px] font-bold tracking-[-0.02em] text-[#0F172A]">
            Good morning, Admin!
          </h1>
          <p className="mt-1 text-sm text-[#475569]">
            Here&apos;s what&apos;s happening across your CleverPe platform.
          </p>
        </div>

        {/* Date Filter Dropdown */}
        <div className="relative self-start sm:self-auto" ref={filterRef}>
          <button
            type="button"
            onClick={() => setFilterOpen((prev) => !prev)}
            aria-expanded={filterOpen}
            aria-haspopup="listbox"
            className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-[#E2E8F0] bg-[#FFFFFF] px-3.5 py-2 text-[13px] font-medium text-[#0F172A] shadow-[0_1px_3px_rgba(15,23,42,0.04)] transition duration-150 ease-out hover:border-[#CBD5E1] focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/20"
          >
            <Calendar className="h-4 w-4 text-[#475569]" />
            <span>{selectedOption.label}</span>
            <ChevronDown
              className={`h-4 w-4 text-[#64748B] transition duration-150 ease-out ${
                filterOpen ? 'rotate-180' : ''
              }`}
            />
          </button>

          {filterOpen && (
            <div
              role="listbox"
              aria-label="Select date range"
              className="absolute right-0 z-20 mt-2 w-44 rounded-[10px] border border-[#E2E8F0] bg-[#FFFFFF] py-1.5 shadow-[0_4px_12px_rgba(15,23,42,0.06)]"
            >
              {DATE_RANGE_OPTIONS.map((option) => {
                const isSelected = option.value === dateRange;
                return (
                  <button
                    key={option.value}
                    type="button"
                    role="option"
                    aria-selected={isSelected}
                    onClick={() => {
                      setDateRange(option.value);
                      setFilterOpen(false);
                    }}
                    className={`flex w-full cursor-pointer items-center justify-between px-3.5 py-2 text-left text-[13px] transition duration-150 ease-out ${
                      isSelected
                        ? 'bg-[#EFF6FF] font-semibold text-[#1D4ED8]'
                        : 'font-medium text-[#334155] hover:bg-[#F8FAFC] hover:text-[#0F172A]'
                    }`}
                  >
                    <span>{option.label}</span>
                    {isSelected && (
                      <Check className="h-3.5 w-3.5 text-[#1D4ED8]" />
                    )}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Overview KPI Stat Cards */}
      <section aria-label="Overview KPI metrics">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {KPI_CARD_CONFIG.map((card) => {
            const Icon = card.icon;
            const metric = stats?.[card.key];

            return (
              <div
                key={card.key}
                className="rounded-[10px] border border-[#E2E8F0] bg-[#FFFFFF] p-5 shadow-[0_1px_3px_rgba(15,23,42,0.04)] transition duration-150 ease-out hover:border-[#CBD5E1] hover:shadow-[0_4px_12px_rgba(15,23,42,0.06)]"
              >
                <div className="flex items-center justify-between gap-3">
                  <span className="text-[13px] font-medium text-[#475569]">
                    {card.label}
                  </span>
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#EFF6FF] text-[#1D4ED8]">
                    <Icon className="h-4.5 w-4.5" strokeWidth={1.9} />
                  </div>
                </div>

                {isOverviewLoading && !stats ? (
                  <div className="mt-3 space-y-2.5 animate-pulse">
                    <div className="h-7 w-24 rounded bg-[#F1F5F9]" />
                    <div className="h-4 w-36 rounded bg-[#F1F5F9]" />
                  </div>
                ) : (
                  <>
                    <p className="mt-2.5 text-[28px] leading-[34px] font-bold tracking-[-0.02em] text-[#0F172A] tabular-nums">
                      {metric?.value ?? '—'}
                    </p>
                    <div className="mt-3 flex items-center gap-2">
                      <span className="inline-flex items-center rounded-full bg-[#DCFCE7] px-2 py-0.5 text-[11px] font-semibold text-[#166534] tabular-nums">
                        {metric?.change ?? '+0.0%'}
                      </span>
                      <span className="text-xs text-[#64748B]">
                        vs previous period
                      </span>
                    </div>
                  </>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Middle Charts Row */}
      <section
        aria-label="Orders trend and top merchants"
        className="grid grid-cols-1 gap-6 lg:grid-cols-3"
      >
        {/* Orders Over Time Area Chart */}
        <div className="rounded-[10px] border border-[#E2E8F0] bg-[#FFFFFF] p-6 shadow-[0_1px_3px_rgba(15,23,42,0.04)] lg:col-span-2">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="text-[16px] leading-[22px] font-semibold tracking-[-0.01em] text-[#0F172A]">
                Orders Over Time
              </h2>
              <p className="mt-1 text-[13px] text-[#64748B]">
                Order volume trend across selected range ({selectedOption.label})
              </p>
            </div>
            <div className="inline-flex items-center gap-2 text-xs font-medium text-[#475569]">
              <span className="h-2 w-2 rounded-full bg-[#1D4ED8]" />
              <span>Orders</span>
            </div>
          </div>

          <div className="mt-5 h-[260px] w-full">
            {isOrdersChartLoading && !ordersOverTime.length ? (
              <div className="h-full w-full animate-pulse rounded-lg bg-[#F1F5F9]" />
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart
                  data={ordersOverTime}
                  margin={{ top: 10, right: 12, left: -12, bottom: 0 }}
                >
                  <defs>
                    <linearGradient
                      id="ordersAreaGradient"
                      x1="0"
                      y1="0"
                      x2="0"
                      y2="1"
                    >
                      <stop offset="0%" stopColor="#1D4ED8" stopOpacity={0.16} />
                      <stop offset="100%" stopColor="#1D4ED8" stopOpacity={0.01} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid
                    strokeDasharray="3 3"
                    vertical={false}
                    stroke="#E2E8F0"
                  />
                  <XAxis
                    dataKey="label"
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: '#64748B', fontSize: 12 }}
                    dy={8}
                  />
                  <YAxis
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: '#64748B', fontSize: 12 }}
                    tickFormatter={(val) =>
                      Number(val).toLocaleString('en-IN')
                    }
                  />
                  <Tooltip
                    content={<OrdersTooltip />}
                    cursor={{ stroke: '#CBD5E1', strokeWidth: 1 }}
                  />
                  <Area
                    type="monotone"
                    dataKey="orders"
                    stroke="#1D4ED8"
                    strokeWidth={2}
                    fill="url(#ordersAreaGradient)"
                    dot={{
                      r: 3.5,
                      fill: '#FFFFFF',
                      stroke: '#1D4ED8',
                      strokeWidth: 2,
                    }}
                    activeDot={{
                      r: 5,
                      fill: '#1D4ED8',
                      stroke: '#FFFFFF',
                      strokeWidth: 2,
                    }}
                  />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        {/* Top Merchants by Sales */}
        <div className="rounded-[10px] border border-[#E2E8F0] bg-[#FFFFFF] p-6 shadow-[0_1px_3px_rgba(15,23,42,0.04)]">
          <div>
            <h2 className="text-[16px] leading-[22px] font-semibold tracking-[-0.01em] text-[#0F172A]">
              Top Merchants by Sales
            </h2>
            <p className="mt-1 text-[13px] text-[#64748B]">
              Top 5 merchants by total sales (₹)
            </p>
          </div>

          <div className="mt-6 space-y-5">
            {isMerchantsLoading && !topMerchants.length
              ? Array.from({ length: 5 }).map((_, index) => (
                  <div key={index} className="space-y-2 animate-pulse">
                    <div className="flex justify-between">
                      <div className="h-3.5 w-28 rounded bg-[#F1F5F9]" />
                      <div className="h-3.5 w-12 rounded bg-[#F1F5F9]" />
                    </div>
                    <div className="h-2 w-full rounded-full bg-[#F1F5F9]" />
                  </div>
                ))
              : topMerchants.map((merchant, index) => {
                  const widthPct = Math.max(
                    Math.round(((merchant.sales || 0) / maxMerchantSales) * 100),
                    6
                  );
                  const barColor =
                    MERCHANT_BAR_COLORS[index % MERCHANT_BAR_COLORS.length];

                  return (
                    <div key={merchant.name} className="space-y-2">
                      <div className="flex items-center justify-between gap-3">
                        <span className="truncate text-[13px] font-medium text-[#0F172A]">
                          {merchant.name}
                        </span>
                        <span className="shrink-0 text-[13px] font-semibold text-[#0F172A] tabular-nums">
                          {merchant.display}
                        </span>
                      </div>
                      <div className="h-2 w-full overflow-hidden rounded-full bg-[#F1F5F9]">
                        <div
                          className="h-full rounded-full transition-all duration-300 ease-out"
                          style={{
                            width: `${widthPct}%`,
                            backgroundColor: barColor,
                          }}
                        />
                      </div>
                    </div>
                  );
                })}
          </div>
        </div>
      </section>

      {/* Financing Insights Donut Charts */}
      <section aria-label="Financing insights" className="space-y-4">
        <h2 className="text-[18px] font-semibold tracking-[-0.015em] text-[#0F172A]">
          Financing Insights
        </h2>
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          {/* Left Card: Lender Financing Mix */}
          <div className="rounded-[10px] border border-[#E2E8F0] bg-[#FFFFFF] p-6 shadow-[0_1px_3px_rgba(15,23,42,0.04)]">
            <div>
              <h3 className="text-[16px] leading-[22px] font-semibold tracking-[-0.01em] text-[#0F172A]">
                Lender Financing Mix
              </h3>
              <p className="mt-1 text-[13px] text-[#64748B]">
                Distribution of financed volume across lending partners
              </p>
            </div>

            <div className="mt-6 flex flex-col items-center gap-6 sm:flex-row">
              {isInsightsLoading && !lenderMix.length ? (
                <div className="h-[176px] w-full animate-pulse rounded-lg bg-[#F1F5F9]" />
              ) : (
                <>
                  <div className="relative h-[176px] w-[176px] shrink-0">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={lenderMix}
                          dataKey="value"
                          nameKey="name"
                          cx="50%"
                          cy="50%"
                          innerRadius={52}
                          outerRadius={75}
                          paddingAngle={0}
                          stroke="none"
                          startAngle={90}
                          endAngle={-270}
                        >
                          {lenderMix.map((entry) => (
                            <Cell key={entry.name} fill={entry.color} />
                          ))}
                        </Pie>
                        <Tooltip content={<DonutTooltip suffix="%" />} />
                      </PieChart>
                    </ResponsiveContainer>
                    <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                      <span className="text-[18px] leading-tight font-bold text-[#0F172A] tabular-nums">
                        100%
                      </span>
                      <span className="text-[11px] font-medium text-[#64748B]">
                        Lender Share
                      </span>
                    </div>
                  </div>

                  <div className="w-full flex-1 space-y-3">
                    {lenderMix.map((item) => (
                      <div
                        key={item.name}
                        className="flex items-center justify-between gap-3 text-[13px]"
                      >
                        <div className="flex min-w-0 items-center gap-2.5">
                          <span
                            className="h-2.5 w-2.5 shrink-0 rounded-full"
                            style={{ backgroundColor: item.color }}
                          />
                          <span className="truncate font-medium text-[#334155]">
                            {item.name}
                          </span>
                        </div>
                        <span className="shrink-0 font-semibold text-[#0F172A] tabular-nums">
                          {item.value}%
                        </span>
                      </div>
                    ))}
                  </div>
                </>
              )}
            </div>
          </div>

          {/* Right Card: Order Status Distribution */}
          <div className="rounded-[10px] border border-[#E2E8F0] bg-[#FFFFFF] p-6 shadow-[0_1px_3px_rgba(15,23,42,0.04)]">
            <div>
              <h3 className="text-[16px] leading-[22px] font-semibold tracking-[-0.01em] text-[#0F172A]">
                Order Status Distribution
              </h3>
              <p className="mt-1 text-[13px] text-[#64748B]">
                Distribution of orders by current order status
              </p>
            </div>

            <div className="mt-6 flex flex-col items-center gap-6 sm:flex-row">
              {isInsightsLoading && !orderStatus.length ? (
                <div className="h-[176px] w-full animate-pulse rounded-lg bg-[#F1F5F9]" />
              ) : (
                <>
                  <div className="relative h-[176px] w-[176px] shrink-0">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={orderStatus}
                          dataKey="count"
                          nameKey="name"
                          cx="50%"
                          cy="50%"
                          innerRadius={52}
                          outerRadius={75}
                          paddingAngle={2}
                          stroke="none"
                          startAngle={90}
                          endAngle={-270}
                        >
                          {orderStatus.map((entry) => (
                            <Cell key={entry.name} fill={entry.color} />
                          ))}
                        </Pie>
                        <Tooltip content={<DonutTooltip suffix=" orders" />} />
                      </PieChart>
                    </ResponsiveContainer>
                    <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                      <span className="text-[18px] leading-tight font-bold text-[#0F172A] tabular-nums">
                        {totalOrdersCount}
                      </span>
                      <span className="text-[11px] font-medium text-[#64748B]">
                        Orders
                      </span>
                    </div>
                  </div>

                  <div className="w-full flex-1 space-y-3.5">
                    {orderStatus.map((item) => (
                      <div
                        key={item.name}
                        className="flex items-center justify-between gap-3 text-[13px]"
                      >
                        <div className="flex min-w-0 items-center gap-2.5">
                          <span
                            className="h-2.5 w-2.5 shrink-0 rounded-full"
                            style={{ backgroundColor: item.color }}
                          />
                          <span className="truncate font-medium text-[#334155]">
                            {item.name}
                          </span>
                        </div>
                        <div className="flex shrink-0 items-center gap-3 tabular-nums">
                          <span className="font-medium text-[#64748B]">
                            {Number(item.count || 0).toLocaleString('en-IN')}
                          </span>
                          <span className="w-11 text-right font-semibold text-[#0F172A]">
                            {item.pct}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Recent Orders Table & Merchant Settlement Overview */}
      <section
        aria-label="Recent orders and settlement overview"
        className="space-y-6"
      >
        {/* Recent Orders Card */}
        <div className="overflow-hidden rounded-[10px] border border-[#E2E8F0] bg-[#FFFFFF] shadow-[0_1px_3px_rgba(15,23,42,0.04)]">
          <div className="flex flex-wrap items-center justify-between gap-3 px-6 py-5">
            <div>
              <h2 className="text-[16px] leading-[22px] font-semibold tracking-[-0.01em] text-[#0F172A]">
                Recent Orders
              </h2>
              <p className="mt-1 text-[13px] text-[#64748B]">
                Latest financing transactions across CleverPe merchants
              </p>
            </div>
            <Link
              to="/orders"
              className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-[#1D4ED8] transition duration-150 ease-out hover:text-[#0037B0]"
            >
              <span>View All</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px] border-collapse text-left">
              <thead>
                <tr className="border-y border-[#E2E8F0] bg-[#F8FAFC]">
                  <th className="px-6 py-3 text-[11px] font-semibold tracking-[0.04em] text-[#64748B] uppercase">
                    Order ID
                  </th>
                  <th className="px-6 py-3 text-[11px] font-semibold tracking-[0.04em] text-[#64748B] uppercase">
                    Customer
                  </th>
                  <th className="px-6 py-3 text-[11px] font-semibold tracking-[0.04em] text-[#64748B] uppercase">
                    Merchant
                  </th>
                  <th className="px-6 py-3 text-[11px] font-semibold tracking-[0.04em] text-[#64748B] uppercase">
                    Order Date
                  </th>
                  <th className="px-6 py-3 text-right text-[11px] font-semibold tracking-[0.04em] text-[#64748B] uppercase">
                    Order Amount
                  </th>
                  <th className="px-6 py-3 text-right text-[11px] font-semibold tracking-[0.04em] text-[#64748B] uppercase">
                    Status
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0]">
                {recentOrders.map((order) => {
                  const statusStyle = ORDER_STATUS_STYLES[order.status] || {
                    pill: 'bg-[#F1F5F9] text-[#334155]',
                    dot: 'bg-[#64748B]',
                  };

                  return (
                    <tr
                      key={order.id}
                      className="transition duration-150 ease-out hover:bg-[#F8FAFC]"
                    >
                      <td className="px-6 py-3.5 font-mono text-[13px] font-medium text-[#1D4ED8] whitespace-nowrap">
                        {order.id}
                      </td>
                      <td className="px-6 py-3.5 text-[13px] font-medium text-[#0F172A] whitespace-nowrap">
                        {order.customer}
                      </td>
                      <td className="px-6 py-3.5 text-[13px] text-[#475569] whitespace-nowrap">
                        {order.merchant}
                      </td>
                      <td className="px-6 py-3.5 text-[13px] text-[#64748B] tabular-nums whitespace-nowrap">
                        {order.date}
                      </td>
                      <td className="px-6 py-3.5 text-right text-[13px] font-semibold text-[#0F172A] tabular-nums whitespace-nowrap">
                        {order.amount}
                      </td>
                      <td className="px-6 py-3.5 text-right whitespace-nowrap">
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[12px] font-medium ${statusStyle.pill}`}
                        >
                          <span
                            className={`h-1.5 w-1.5 rounded-full ${statusStyle.dot}`}
                          />
                          <span>{order.status}</span>
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Merchant Settlement Overview Card */}
        <div className="rounded-[10px] border border-[#E2E8F0] bg-[#FFFFFF] p-6 shadow-[0_1px_3px_rgba(15,23,42,0.04)]">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-[14px] leading-[20px] font-semibold text-[#0F172A]">
              Merchant Settlement Overview
            </h2>
            <span className="text-xs font-medium text-[#64748B]">
              {selectedOption.label}
            </span>
          </div>

          <div className="mt-4 grid grid-cols-2 gap-6 border-t border-[#E2E8F0] pt-4 lg:grid-cols-4">
            <div>
              <p className="text-xs font-medium text-[#64748B]">
                Pending Settlements
              </p>
              <p className="mt-1 text-[18px] font-bold tracking-[-0.01em] text-[#0F172A] tabular-nums">
                {settlementOverview?.pendingSettlement ?? '—'}
              </p>
            </div>
            <div>
              <p className="text-xs font-medium text-[#64748B]">
                Completed Settlements
              </p>
              <p className="mt-1 text-[18px] font-bold tracking-[-0.01em] text-[#0F172A] tabular-nums">
                {settlementOverview?.completedSettlements ?? '—'}
              </p>
            </div>
            <div>
              <p className="text-xs font-medium text-[#64748B]">
                Active Merchants
              </p>
              <p className="mt-1 text-[18px] font-bold tracking-[-0.01em] text-[#0F172A] tabular-nums">
                {settlementOverview?.settledMerchants ?? '—'}
              </p>
            </div>
            <div>
              <p className="text-xs font-medium text-[#64748B]">
                New Customers
              </p>
              <p className="mt-1 text-[18px] font-bold tracking-[-0.01em] text-[#0F172A] tabular-nums">
                {settlementOverview?.totalTransactions ?? '—'}
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
