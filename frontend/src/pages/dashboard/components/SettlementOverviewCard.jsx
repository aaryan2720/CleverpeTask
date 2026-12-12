export default function SettlementOverviewCard({
  settlementOverview,
  rangeLabel,
  isLoading = false,
}) {
  const items = [
    {
      label: 'Total Settlements',
      value: settlementOverview?.totalSettlements ?? '—',
      dotColor: 'bg-[#1D4ED8]',
      valueClass: 'text-[#0F172A]',
    },
    {
      label: 'Completed Settlements',
      value: settlementOverview?.completedSettlements ?? '—',
      dotColor: 'bg-[#15803D]',
      valueClass: 'text-[#0F172A]',
    },
    {
      label: 'Pending Settlements',
      value: settlementOverview?.pendingSettlements ?? '—',
      dotColor: 'bg-[#D97706]',
      valueClass: 'text-[#0F172A]',
    },
    {
      label: 'Failed Settlements',
      value: settlementOverview?.failedSettlements ?? '—',
      dotColor: 'bg-[#DC2626]',
      valueClass: 'text-[#DC2626]',
    },
  ];

  return (
    <section
      aria-label="Merchant settlement overview"
      className="rounded-[10px] border border-[#E2E8F0] bg-[#FFFFFF] px-6 py-5 shadow-[0_1px_3px_rgba(15,23,42,0.04)]"
    >
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-[14px] leading-[20px] font-semibold text-[#0F172A]">
          Merchant Settlement Overview
        </h2>
        <span className="text-xs font-medium text-[#64748B]">
          {rangeLabel}
        </span>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-6 border-t border-[#E2E8F0] pt-4 lg:grid-cols-4">
        {items.map((item) => (
          <div key={item.label}>
            <p className="flex items-center gap-1.5 text-xs font-medium text-[#64748B]">
              <span className={`h-1.5 w-1.5 rounded-full ${item.dotColor}`} />
              <span>{item.label}</span>
            </p>
            {isLoading && !settlementOverview ? (
              <div className="mt-1.5 h-6 w-20 animate-pulse rounded bg-[#F1F5F9]" />
            ) : (
              <p
                className={`mt-1 text-[18px] font-bold tracking-[-0.01em] tabular-nums ${item.valueClass}`}
              >
                {item.value}
              </p>
            )}
          </div>
        ))}
      </div>
    </section>
  );
}
