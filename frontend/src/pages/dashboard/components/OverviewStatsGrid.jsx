import { IndianRupee, ShoppingBag, Store, Users } from 'lucide-react';

const KPI_CARD_CONFIG = [
  { key: 'totalOrders', label: 'Total Orders', icon: ShoppingBag },
  { key: 'totalOrderValue', label: 'Total Order Value', icon: IndianRupee },
  { key: 'totalMerchants', label: 'Total Merchants', icon: Store },
  { key: 'totalCustomers', label: 'Total Customers', icon: Users },
];

export default function OverviewStatsGrid({ stats, isLoading = false }) {
  return (
    <section
      aria-label="Overview KPI metrics"
      className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
    >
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
    </section>
  );
}
