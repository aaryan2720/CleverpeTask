import { useMemo } from 'react';
import { IndianRupee, Landmark, ShoppingBag } from 'lucide-react';
import { formatINR } from '../../../utils/currencyUtils';

export default function LenderStats({ lenders = [], isLoading = false }) {
  const stats = useMemo(() => {
    const total = lenders.length;
    const active = lenders.filter((l) => l.status === 'Active').length;
    const totalOrders = lenders.reduce((sum, l) => sum + (l.associatedOrders || 0), 0);
    const totalValue = lenders.reduce((sum, l) => sum + (l.totalOrderValue || 0), 0);
    return { total, active, totalOrders, totalValue };
  }, [lenders]);

  const cards = [
    {
      label: 'Total Lenders',
      value: stats.total.toLocaleString('en-IN'),
      badge: `${stats.active} Active`,
      badgeClass: 'bg-[#DCFCE7] text-[#15803D]',
      subtext: 'lending partners onboarded',
      icon: Landmark,
    },
    {
      label: 'Total Associated Orders',
      value: stats.totalOrders.toLocaleString('en-IN'),
      badge: '100%',
      badgeClass: 'bg-[#DBEAFE] text-[#1D4ED8]',
      subtext: 'linked to merchant settlements',
      icon: ShoppingBag,
    },
    {
      label: 'Total Order Value',
      value: formatINR(stats.totalValue),
      badge: 'Tracked',
      badgeClass: 'bg-[#DCFCE7] text-[#15803D]',
      subtext: 'across all financing orders',
      icon: IndianRupee,
    },
  ];

  return (
    <section
      aria-label="Lender overview metrics"
      className="grid grid-cols-1 gap-4 md:grid-cols-3"
    >
      {cards.map((card) => {
        const Icon = card.icon;
        return (
          <div
            key={card.label}
            className="rounded-[10px] border border-[#E2E8F0] bg-[#FFFFFF] p-5 shadow-[0_1px_3px_rgba(15,23,42,0.04)]"
          >
            <div className="flex items-center justify-between gap-3">
              <span className="text-[13px] font-medium text-[#475569]">
                {card.label}
              </span>
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#EFF6FF] text-[#1D4ED8]">
                <Icon className="h-4 w-4" strokeWidth={1.9} />
              </div>
            </div>

            {isLoading ? (
              <div className="mt-3 space-y-2 animate-pulse">
                <div className="h-7 w-24 rounded bg-[#F1F5F9]" />
                <div className="h-4 w-36 rounded bg-[#F1F5F9]" />
              </div>
            ) : (
              <>
                <p className="mt-2 text-[26px] leading-[32px] font-bold tracking-[-0.02em] text-[#0F172A] tabular-nums">
                  {card.value}
                </p>
                <div className="mt-3 flex items-center gap-2">
                  <span
                    className={`inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-semibold tabular-nums ${card.badgeClass}`}
                  >
                    {card.badge}
                  </span>
                  <span className="text-xs text-[#64748B]">{card.subtext}</span>
                </div>
              </>
            )}
          </div>
        );
      })}
    </section>
  );
}
