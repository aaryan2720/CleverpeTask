import { useMemo } from 'react';
import { ShieldCheck, ShoppingBag, UserPlus, Users } from 'lucide-react';

export default function CustomerStats({ customers = [], isLoading = false }) {
  const stats = useMemo(() => {
    const total = customers.length;
    const active = customers.filter((c) => c.status === 'Active').length;
    const activePct = total > 0 ? ((active / total) * 100).toFixed(1) : '0.0';

    const currentMonthKey = new Date().toISOString().slice(0, 7);
    const targetMonthKey =
      customers.some((c) => c.registrationDate?.startsWith(currentMonthKey))
        ? currentMonthKey
        : '2026-12';

    const newThisMonth = customers.filter((c) =>
      c.registrationDate?.startsWith(targetMonthKey)
    ).length;
    const newPct =
      total > 0 ? ((newThisMonth / total) * 100).toFixed(1) : '0.0';

    const withOrders = customers.filter((c) => (c.totalOrders || 0) > 0).length;
    const conversionPct =
      total > 0 ? ((withOrders / total) * 100).toFixed(1) : '0.0';

    return {
      total,
      active,
      activePct,
      newThisMonth,
      newPct,
      withOrders,
      conversionPct,
    };
  }, [customers]);

  const cards = [
    {
      label: 'Total Customers',
      value: stats.total,
      meta: `${stats.total} registered`,
      metaClass: 'text-[#64748B]',
      icon: Users,
      iconBox: 'bg-[#EFF6FF] text-[#1D4ED8]',
    },
    {
      label: 'Active Customers',
      value: stats.active,
      meta: `${stats.activePct}% active`,
      metaClass: 'text-[#15803D] font-medium',
      icon: ShieldCheck,
      iconBox: 'bg-[#DCFCE7] text-[#15803D]',
    },
    {
      label: 'New Customers This Month',
      value: stats.newThisMonth,
      meta: `${stats.newPct}% this month`,
      metaClass: 'text-[#1D4ED8] font-medium',
      icon: UserPlus,
      iconBox: 'bg-[#EFF6FF] text-[#1D4ED8]',
    },
    {
      label: 'Customers With Orders',
      value: stats.withOrders,
      meta: `${stats.conversionPct}% conversion`,
      metaClass: 'text-[#475569]',
      icon: ShoppingBag,
      iconBox: 'bg-[#F1F5F9] text-[#475569]',
    },
  ];

  return (
    <section
      aria-label="Customer overview metrics"
      className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
    >
      {cards.map((card) => {
        const Icon = card.icon;
        return (
          <div
            key={card.label}
            className="rounded-[10px] border border-[#E2E8F0] bg-[#FFFFFF] p-4.5 shadow-[0_1px_3px_rgba(15,23,42,0.04)] transition duration-150 ease-out hover:border-[#CBD5E1]"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-[12.5px] font-medium text-[#475569]">
                {card.label}
              </span>
              <div
                className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${card.iconBox}`}
              >
                <Icon className="h-4 w-4" strokeWidth={1.9} />
              </div>
            </div>

            {isLoading ? (
              <div className="mt-3 flex items-baseline justify-between animate-pulse">
                <div className="h-7 w-12 rounded bg-[#F1F5F9]" />
                <div className="h-3.5 w-20 rounded bg-[#F1F5F9]" />
              </div>
            ) : (
              <div className="mt-3 flex items-baseline justify-between gap-2">
                <span className="text-[24px] leading-[30px] font-bold tracking-[-0.02em] text-[#0F172A] tabular-nums">
                  {card.value.toLocaleString('en-IN')}
                </span>
                <span className={`text-xs tabular-nums ${card.metaClass}`}>
                  {card.meta}
                </span>
              </div>
            )}
          </div>
        );
      })}
    </section>
  );
}
