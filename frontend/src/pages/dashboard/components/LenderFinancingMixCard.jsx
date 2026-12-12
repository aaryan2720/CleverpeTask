import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';

function LenderTooltip({ active, payload }) {
  if (!active || !payload?.length) return null;
  const entry = payload[0];
  return (
    <div className="rounded-lg border border-[#E2E8F0] bg-[#FFFFFF] px-3 py-2 shadow-[0_4px_12px_rgba(15,23,42,0.08)]">
      <p className="text-[11px] font-medium text-[#64748B]">{entry.name}</p>
      <p className="mt-0.5 text-[13px] font-semibold text-[#0F172A] tabular-nums">
        {Number(entry.value).toLocaleString('en-IN')}%
      </p>
    </div>
  );
}

export default function LenderFinancingMixCard({
  lenderMix = [],
  isLoading = false,
}) {
  return (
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
        {isLoading && !lenderMix.length ? (
          <div className="h-[176px] w-full animate-pulse rounded-lg bg-[#F1F5F9]" />
        ) : !lenderMix.length ? (
          <div className="flex h-[176px] w-full items-center justify-center rounded-lg border border-dashed border-[#E2E8F0] bg-[#F8FAFC] px-4 text-center">
            <p className="text-[13px] text-[#64748B]">
              No lender financing activity for the selected period.
            </p>
          </div>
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
                  <Tooltip content={<LenderTooltip />} />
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
  );
}
