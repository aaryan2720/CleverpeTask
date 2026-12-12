import { Link } from 'react-router-dom';
import { Search } from 'lucide-react';
import StatusBadge from '../../../components/StatusBadge';
import { formatINR, formatShortDate } from '../utils/reportUtils';

export default function SettlementRecordsTable({
  records,
  totalCount,
  search,
  onSearchChange,
  footer,
}) {
  return (
    <section className="flex flex-col overflow-hidden rounded-[12px] border border-[#e2e8f0] bg-white shadow-[0px_1px_2px_0px_#0000000d]">
      {/* Table Top Header */}
      <div className="flex flex-wrap items-center justify-between gap-[12px] border-b border-[#e2e8f0] px-[16px] pt-[12px] pb-[13px]">
        <div className="flex items-center gap-[8px]">
          <h2 className="text-[16px] font-semibold leading-[24px] text-[#0f172a]">
            Settlement Records
          </h2>
          <span className="text-[12px] font-medium leading-[16px] tracking-[0.2px] text-[#475569]">
            {totalCount} records
          </span>
        </div>

        <div className="relative w-full sm:w-[288px]">
          <Search className="pointer-events-none absolute left-[10px] top-1/2 size-[16px] -translate-y-1/2 text-[#475569]" />
          <input
            type="text"
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search Order ID or Merchant..."
            className="h-[36px] w-full rounded-[8px] border border-[#e2e8f0] bg-white pl-[32px] pr-[12px] text-[13px] text-[#0f172a] placeholder:text-[#475569] focus:border-[#1d4ed8] focus:outline-none"
          />
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-left">
          <thead>
            <tr className="border-b border-[#e2e8f0] bg-[#f8fafc]">
              <th className="p-[12px] text-[11px] font-semibold leading-[14px] tracking-[0.4px] text-[#475569]">
                Order ID
              </th>
              <th className="p-[12px] text-[11px] font-semibold leading-[14px] tracking-[0.4px] text-[#475569]">
                Customer
              </th>
              <th className="p-[12px] text-[11px] font-semibold leading-[14px] tracking-[0.4px] text-[#475569]">
                Merchant
              </th>
              <th className="p-[12px] text-[11px] font-semibold leading-[14px] tracking-[0.4px] text-[#475569]">
                Order Date
              </th>
              <th className="p-[12px] text-right text-[11px] font-semibold leading-[14px] tracking-[0.4px] text-[#475569]">
                Order Amount
              </th>
              <th className="p-[12px] text-right text-[11px] font-semibold leading-[14px] tracking-[0.4px] text-[#475569]">
                Merchant Settlement
              </th>
              <th className="p-[12px] text-[11px] font-semibold leading-[14px] tracking-[0.4px] text-[#475569]">
                Settlement Status
              </th>
              <th className="p-[12px] text-right text-[11px] font-semibold leading-[14px] tracking-[0.4px] text-[#475569]">
                View Details
              </th>
            </tr>
          </thead>
          <tbody>
            {records.length === 0 ? (
              <tr>
                <td colSpan={8} className="px-[16px] py-[40px] text-center text-[14px] text-[#64748b]">
                  No settlement records found for the selected period.
                </td>
              </tr>
            ) : (
              records.map((rec) => (
                <tr
                  key={rec.id}
                  className="border-t border-[#e2e8f0] transition-colors hover:bg-[#f8fafc]/70"
                >
                  <td className="px-[12px] py-[16px] font-mono text-[12px] font-medium leading-[16px] text-[#1d4ed8] whitespace-nowrap">
                    <Link to={`/orders/${rec.id}`} className="hover:underline">
                      {rec.orderId}
                    </Link>
                  </td>
                  <td className="px-[12px] py-[16px] text-[13px] font-normal leading-[18px] text-[#0f172a] whitespace-nowrap">
                    {rec.customerName}
                  </td>
                  <td className="px-[12px] py-[16px] text-[13px] font-normal leading-[18px] text-[#0f172a] whitespace-nowrap">
                    {rec.merchantName}
                  </td>
                  <td className="px-[12px] py-[16px] text-[13px] font-normal leading-[18px] text-[#475569] whitespace-nowrap">
                    {formatShortDate(rec.orderDate)}
                  </td>
                  <td className="px-[12px] py-[16px] text-right text-[13px] font-normal leading-[18px] text-[#0f172a] whitespace-nowrap">
                    {formatINR(rec.orderAmount)}
                  </td>
                  <td className="px-[12px] py-[16px] text-right text-[14px] font-medium leading-[20px] text-[#0f172a] whitespace-nowrap">
                    {formatINR(rec.settlementAmount)}
                  </td>
                  <td className="px-[12px] py-[14px] whitespace-nowrap">
                    <StatusBadge status={rec.settlementStatus} showDot={false} />
                  </td>
                  <td className="px-[12px] py-[14px] text-right whitespace-nowrap">
                    <Link
                      to={`/orders/${rec.id}`}
                      className="inline-flex items-center justify-center rounded-[8px] border border-[#e2e8f0] bg-white px-[10px] py-[5px] text-[11px] font-semibold leading-[14px] tracking-[0.4px] text-[#1d4ed8] transition-colors hover:bg-[#f8fafc]"
                    >
                      View Details
                    </Link>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {footer}
    </section>
  );
}
