import { formatINR } from '../utils/reportUtils';

export default function SettlementOverviewCards({ overview }) {
  const cards = [
    {
      label: 'Total Order Amount',
      value: formatINR(overview.totalOrderAmount),
      containerClass: 'bg-[#f8fafc] border-[#e2e8f0]',
      labelClass: 'text-[#475569]',
      valueClass: 'text-[#0f172a]',
    },
    {
      label: 'Processing / Platform Fee',
      value: formatINR(overview.processingFee),
      containerClass: 'bg-[#f8fafc] border-[#e2e8f0]',
      labelClass: 'text-[#475569]',
      valueClass: 'text-[#0f172a]',
    },
    {
      label: 'Merchant Settlement Amount',
      value: formatINR(overview.merchantSettlementAmount),
      containerClass: 'bg-[#dcfce7]/35 border-[#e2e8f0]',
      labelClass: 'text-[#166534]',
      valueClass: 'text-[#166534]',
    },
    {
      label: 'Pending Settlement Amount',
      value: formatINR(overview.pendingSettlementAmount),
      containerClass: 'bg-[#fef3c7]/35 border-[#e2e8f0]',
      labelClass: 'text-[#92400e]',
      valueClass: 'text-[#92400e]',
    },
  ];

  return (
    <section className="flex flex-col gap-[12px] rounded-[12px] border border-[#e2e8f0] bg-white p-[17px] shadow-[0px_1px_1px_#0000000d]">
      <h2 className="text-[16px] font-semibold leading-[24px] text-[#0f172a]">
        Settlement Calculation Overview
      </h2>

      <div className="grid grid-cols-1 gap-[12px] sm:grid-cols-2 lg:grid-cols-4">
        {cards.map((card) => (
          <div
            key={card.label}
            className={`flex flex-col gap-[4px] rounded-[8px] border p-[13px] ${card.containerClass}`}
          >
            <span
              className={`text-[11px] font-semibold leading-[14px] tracking-[0.4px] ${card.labelClass}`}
            >
              {card.label}
            </span>
            <span className={`text-[16px] font-semibold leading-[24px] ${card.valueClass}`}>
              {card.value}
            </span>
          </div>
        ))}
      </div>
    </section>
  );
}
