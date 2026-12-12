import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';

function StatusTooltip({ active, payload }) {
  if (!active || !payload?.length) return null;
  const entry = payload[0];
  return (
    <div className="rounded-lg border border-[#E2E8F0] bg-[#FFFFFF] px-3 py-2 shadow-[0_4px_12px_rgba(15,23,42,0.08)]">
      <p className="text-[11px] font-medium text-[#64748B]">{entry.name}</p>
      <p className="mt-0.5 text-[13px] font-semibold text-[#0F172A] tabular-nums">
        {Number(entry.value).toLocaleString('en-IN')} orders
      </p>
    </div>
  );
}

export default function OrderStatusDistributionCard({
  orderStatus = [],
  totalOrdersCount = '0',
  isLoading = false,
}) {
  return (
    <div className="rounded-[10px] border border-[#E2E8F0] bg-[#FFFFFF] p-6 shadow-[0_1px_3px_rgba(15,23,42,0.04)]">
      <div>
        <h3 className="text-[16px] leading-[22px] font-semibold tracking-[-0.01em] text-[#0F172A]">
          Order Status Distribution
        </h3>
        <p className="mt-1 text-[13px] text-[#64748B]">
          Distribution of orders by current order status.
        </p>
      </div>

      <div className="mt-6 flex flex-col items-center gap-6 sm:flex-row">
        {isLoading && !orderStatus.length ? (
          <div className="h-[176px] w-full animate-pulse rounded-lg bg-[#F1F5F9]" />
        ) : !orderStatus.length || orderStatus.every((s) => (s.count || 0) === 0) ? (
          <div className="flex h-[176px] w-full items-center justify-center rounded-lg border border-dashed border-[#E2E8F0] bg-[#F8FAFC] px-4 text-center">
            <p className="text-[13px] text-[#64748B]">
              No order status data for the selected period.
            </p>
          </div>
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
                  <Tooltip content={<StatusTooltip />} />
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
  );
}
