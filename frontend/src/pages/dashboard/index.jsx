import { useContext, useEffect, useRef, useState } from 'react';
import {
  keepPreviousData,
  QueryClient,
  QueryClientContext,
  QueryClientProvider,
  useQuery,
} from '@tanstack/react-query';
import {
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
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { getDashboardStats } from './service/dashboardService';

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

const fallbackQueryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 60 * 1000,
      refetchOnWindowFocus: false,
    },
  },
});

function DashboardContent() {
  const [dateRange, setDateRange] = useState('month');
  const [filterOpen, setFilterOpen] = useState(false);
  const filterRef = useRef(null);

  const selectedOption =
    DATE_RANGE_OPTIONS.find((opt) => opt.value === dateRange) ||
    DATE_RANGE_OPTIONS[2];

  const { data, isLoading } = useQuery({
    queryKey: ['dashboardStats', dateRange],
    queryFn: () => getDashboardStats(dateRange),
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

  const stats = data?.stats;
  const ordersOverTime = data?.ordersOverTime || [];
  const topMerchants = (data?.topMerchants || []).slice(0, 5);
  const maxMerchantSales = Math.max(
    ...topMerchants.map((merchant) => merchant.sales || 0),
    1
  );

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

      {/* Step 2: 4 Overview KPI Stat Cards */}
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

                {isLoading && !stats ? (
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

      {/* Step 3: Middle Charts Row */}
      <section
        aria-label="Orders trend and top merchants"
        className="grid grid-cols-1 gap-6 lg:grid-cols-3"
      >
        {/* Left (2 cols): Orders Over Time Area Chart */}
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
            {isLoading && !ordersOverTime.length ? (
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

        {/* Right (1 col): Top Merchants by Sales */}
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
            {isLoading && !topMerchants.length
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

      {/* Placeholder 3: Financing Insights */}
      <section aria-label="Financing insights placeholder" className="space-y-4">
        <h2 className="text-[18px] font-semibold tracking-[-0.015em] text-[#0F172A]">
          Financing Insights
        </h2>
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <div className="flex h-60 flex-col justify-between rounded-[10px] border border-dashed border-[#E2E8F0] bg-[#FFFFFF] p-6 shadow-[0_1px_3px_rgba(15,23,42,0.04)]">
            <span className="text-[15px] font-semibold text-[#0F172A]">
              Financing Product Mix
            </span>
            <div className="flex flex-1 items-center justify-center text-xs text-[#94A3B8]">
              Donut chart placeholder ({selectedOption.label})
            </div>
          </div>

          <div className="flex h-60 flex-col justify-between rounded-[10px] border border-dashed border-[#E2E8F0] bg-[#FFFFFF] p-6 shadow-[0_1px_3px_rgba(15,23,42,0.04)]">
            <span className="text-[15px] font-semibold text-[#0F172A]">
              Order Status Distribution
            </span>
            <div className="flex flex-1 items-center justify-center text-xs text-[#94A3B8]">
              Status distribution placeholder ({selectedOption.label})
            </div>
          </div>
        </div>
      </section>

      {/* Placeholder 4: Recent Orders Table & Settlement Overview */}
      <section
        aria-label="Recent orders and settlements placeholder"
        className="space-y-6"
      >
        <div className="flex h-56 flex-col justify-between rounded-[10px] border border-dashed border-[#E2E8F0] bg-[#FFFFFF] p-6 shadow-[0_1px_3px_rgba(15,23,42,0.04)]">
          <span className="text-[16px] font-semibold text-[#0F172A]">
            Recent Orders
          </span>
          <div className="flex flex-1 items-center justify-center text-xs text-[#94A3B8]">
            Recent orders table placeholder ({selectedOption.label})
          </div>
        </div>

        <div className="flex h-28 flex-col justify-between rounded-[10px] border border-dashed border-[#E2E8F0] bg-[#FFFFFF] p-5 shadow-[0_1px_3px_rgba(15,23,42,0.04)]">
          <span className="text-[14px] font-semibold text-[#0F172A]">
            Merchant Settlement Overview
          </span>
          <span className="text-xs text-[#94A3B8]">
            Settlement summary placeholder ({selectedOption.label})
          </span>
        </div>
      </section>
    </div>
  );
}

export default function Dashboard() {
  const existingClient = useContext(QueryClientContext);

  if (existingClient) {
    return <DashboardContent />;
  }

  return (
    <QueryClientProvider client={fallbackQueryClient}>
      <DashboardContent />
    </QueryClientProvider>
  );
}
