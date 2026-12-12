import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';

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

export default function OrdersOverTimeCard({
  ordersOverTime = [],
  rangeLabel,
  isLoading = false,
  className = '',
}) {
  return (
    <div
      className={`rounded-[10px] border border-[#E2E8F0] bg-[#FFFFFF] p-6 shadow-[0_1px_3px_rgba(15,23,42,0.04)] ${className}`}
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-[16px] leading-[22px] font-semibold tracking-[-0.01em] text-[#0F172A]">
            Orders Over Time
          </h2>
          <p className="mt-1 text-[13px] text-[#64748B]">
            Order volume trend across selected range ({rangeLabel})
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
        ) : !ordersOverTime.length || ordersOverTime.every((p) => (p.orders || 0) === 0) ? (
          <div className="flex h-full w-full flex-col items-center justify-center rounded-lg border border-dashed border-[#E2E8F0] bg-[#F8FAFC] text-center px-4">
            <p className="text-[13px] font-medium text-[#475569]">
              No order activity for the selected period.
            </p>
            <p className="mt-1 text-[12px] text-[#94A3B8]">
              Try selecting a different date range to view order trends.
            </p>
          </div>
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
                tickFormatter={(val) => Number(val).toLocaleString('en-IN')}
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
                dot={{ r: 3.5, fill: '#FFFFFF', stroke: '#1D4ED8', strokeWidth: 2 }}
                activeDot={{ r: 5, fill: '#1D4ED8', stroke: '#FFFFFF', strokeWidth: 2 }}
              />
            </AreaChart>
          </ResponsiveContainer>
        )}
      </div>
    </div>
  );
}
