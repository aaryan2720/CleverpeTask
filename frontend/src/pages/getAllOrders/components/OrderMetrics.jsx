import { ShoppingBag, CheckCircle2, Clock, IndianRupee } from 'lucide-react';
import { formatCompactINR } from '../utils/orderFormatters';

export default function OrderMetrics({ metrics }) {
  const cards = [
    {
      title: 'Total Orders',
      value: metrics.totalOrders.toLocaleString('en-IN'),
      badge: metrics.totalOrders > 0 ? 'Filtered' : '0',
      badgeClass: metrics.totalOrders > 0 ? 'bg-[#eff6ff] text-[#1d4ed8]' : 'bg-[#f1f5f9] text-[#64748b]',
      subtext: 'in selected range',
      iconBg: 'bg-[#eff6ff] text-[#1d4ed8]',
      Icon: ShoppingBag,
    },
    {
      title: 'Completed Orders',
      value: metrics.completedOrders.toLocaleString('en-IN'),
      badge: `${metrics.completionRate}%`,
      badgeClass: 'bg-[#ecfdf5] text-[#15803d]',
      subtext: 'completion rate',
      iconBg: 'bg-[#ecfdf5] text-[#15803d]',
      Icon: CheckCircle2,
    },
    {
      title: 'Pending Orders',
      value: metrics.pendingOrders.toLocaleString('en-IN'),
      badge: `${metrics.pendingRate}%`,
      badgeClass: 'bg-[#fffbeb] text-[#b45309]',
      subtext: 'awaiting confirmation',
      iconBg: 'bg-[#fffbeb] text-[#b45309]',
      Icon: Clock,
    },
    {
      title: 'Total Order Value',
      value: formatCompactINR(metrics.totalValue),
      badge: metrics.totalOrders > 0 ? 'INR' : '₹0',
      badgeClass: metrics.totalOrders > 0 ? 'bg-[#eff6ff] text-[#1d4ed8]' : 'bg-[#f1f5f9] text-[#64748b]',
      subtext: 'total value',
      iconBg: 'bg-[#eff6ff] text-[#1d4ed8]',
      Icon: IndianRupee,
    },
  ];

  return (
    <section className="grid grid-cols-1 gap-[16px] sm:grid-cols-2 xl:grid-cols-4">
      {cards.map((card) => {
        const Icon = card.Icon;
        return (
          <article
            key={card.title}
            className="flex flex-col justify-between gap-[8px] rounded-[12px] border border-[#e2e8f0] bg-white p-[17px] shadow-[0px_1px_1px_#0000000d]"
          >
            <div className="flex items-start justify-between">
              <div className="flex flex-col gap-[4px]">
                <h3 className="text-[12px] font-medium leading-[16px] tracking-[0.12px] text-[#475569]">
                  {card.title}
                </h3>
                <p className="text-[28px] font-bold leading-[34px] tracking-[-0.56px] text-[#0f172a]">
                  {card.value}
                </p>
              </div>
              <div
                className={`flex size-[36px] shrink-0 items-center justify-center rounded-[8px] ${card.iconBg}`}
              >
                <Icon className="size-[18px]" strokeWidth={1.9} />
              </div>
            </div>
            <div className="flex items-center gap-[8px]">
              <span
                className={`inline-flex items-center rounded-full px-[8px] py-[2px] text-[12px] font-medium leading-[16px] tracking-[0.12px] ${card.badgeClass}`}
              >
                {card.badge}
              </span>
              <span className="text-[13px] font-normal leading-[18px] text-[#64748b]">
                {card.subtext}
              </span>
            </div>
          </article>
        );
      })}
    </section>
  );
}
