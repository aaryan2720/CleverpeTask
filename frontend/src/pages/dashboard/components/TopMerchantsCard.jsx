const MERCHANT_BAR_COLORS = [
  '#1D4ED8',
  '#2563EB',
  '#3B82F6',
  '#60A5FA',
  '#93C5FD',
];

export default function TopMerchantsCard({
  topMerchants = [],
  isLoading = false,
  className = '',
}) {
  const merchants = topMerchants.slice(0, 5);
  const maxSales = Math.max(...merchants.map((m) => m.sales || 0), 1);

  return (
    <div
      className={`rounded-[10px] border border-[#E2E8F0] bg-[#FFFFFF] p-6 shadow-[0_1px_3px_rgba(15,23,42,0.04)] ${className}`}
    >
      <div>
        <h2 className="text-[16px] leading-[22px] font-semibold tracking-[-0.01em] text-[#0F172A]">
          Top Merchants by Sales
        </h2>
        <p className="mt-1 text-[13px] text-[#64748B]">
          Top 5 merchants by total sales (₹)
        </p>
      </div>

      <div className="mt-6 space-y-5">
        {isLoading && !merchants.length
          ? Array.from({ length: 5 }).map((_, idx) => (
              <div key={idx} className="space-y-2 animate-pulse">
                <div className="flex justify-between">
                  <div className="h-3.5 w-28 rounded bg-[#F1F5F9]" />
                  <div className="h-3.5 w-12 rounded bg-[#F1F5F9]" />
                </div>
                <div className="h-2 w-full rounded-full bg-[#F1F5F9]" />
              </div>
            ))
          : !merchants.length ? (
              <div className="flex h-[200px] items-center justify-center rounded-lg border border-dashed border-[#E2E8F0] bg-[#F8FAFC] px-4 text-center">
                <p className="text-[13px] text-[#64748B]">
                  No merchant sales found for the selected period.
                </p>
              </div>
            ) : merchants.map((merchant, index) => {
              const widthPct = Math.max(
                Math.round(((merchant.sales || 0) / maxSales) * 100),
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
                      style={{ width: `${widthPct}%`, backgroundColor: barColor }}
                    />
                  </div>
                </div>
              );
            })}
      </div>
    </div>
  );
}
