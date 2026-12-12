import { Eye, Landmark, Pencil, Trash2 } from 'lucide-react';
import Pagination from '../../../components/Pagination';
import StatusBadge from '../../../components/StatusBadge';
import { formatINR } from '../../../utils/currencyUtils';

export default function LenderTable({
  lenders = [],
  totalEntries = 0,
  currentPage = 1,
  pageSize = 8,
  isLoading = false,
  onPageChange,
  onView,
  onEdit,
  onDeactivate,
  onClearFilters,
}) {
  return (
    <section
      aria-label="All lenders table"
      className="overflow-hidden rounded-[10px] border border-[#E2E8F0] bg-[#FFFFFF] shadow-[0_1px_3px_rgba(15,23,42,0.04)]"
    >
      {/* Card Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E2E8F0] px-3.5 py-4">
        <div className="flex items-center gap-2.5">
          <h2 className="text-[15px] font-semibold text-[#0F172A]">
            All Lenders
          </h2>
          <span className="rounded-full bg-[#EFF6FF] px-2.5 py-0.5 text-[11px] font-semibold text-[#1D4ED8] tabular-nums">
            {totalEntries} records
          </span>
        </div>
        <span className="text-xs text-[#64748B]">
          Registered lending partners on TEAM B
        </span>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[880px] border-collapse text-left">
          <thead>
            <tr className="border-b border-[#E2E8F0] bg-[#F8FAFC]">
              <th className="px-3.5 py-3 text-[11px] font-semibold tracking-[0.04em] text-[#64748B] uppercase">
                Sr. No.
              </th>
              <th className="px-3.5 py-3 text-[11px] font-semibold tracking-[0.04em] text-[#64748B] uppercase">
                Lender Code
              </th>
              <th className="px-3.5 py-3 text-[11px] font-semibold tracking-[0.04em] text-[#64748B] uppercase">
                Lender Name
              </th>
              <th className="px-3.5 py-3 text-[11px] font-semibold tracking-[0.04em] text-[#64748B] uppercase">
                Lender Details
              </th>
              <th className="px-3.5 py-3 text-right text-[11px] font-semibold tracking-[0.04em] text-[#64748B] uppercase">
                Associated Orders
              </th>
              <th className="px-3.5 py-3 text-right text-[11px] font-semibold tracking-[0.04em] text-[#64748B] uppercase">
                Total Order Value
              </th>
              <th className="px-3.5 py-3 text-[11px] font-semibold tracking-[0.04em] text-[#64748B] uppercase">
                Status
              </th>
              <th className="px-3.5 py-3 text-right text-[11px] font-semibold tracking-[0.04em] text-[#64748B] uppercase">
                Actions
              </th>
            </tr>
          </thead>

          <tbody className="divide-y divide-[#E2E8F0]">
            {isLoading ? (
              Array.from({ length: 5 }).map((_, idx) => (
                <tr key={idx} className="animate-pulse">
                  <td className="px-3.5 py-4"><div className="h-4 w-20 rounded bg-[#F1F5F9]" /></td>
                  <td className="px-3.5 py-4"><div className="h-4 w-40 rounded bg-[#F1F5F9]" /></td>
                  <td className="px-3.5 py-4"><div className="h-4 w-44 rounded bg-[#F1F5F9]" /></td>
                  <td className="px-3.5 py-4 text-right"><div className="ml-auto h-4 w-10 rounded bg-[#F1F5F9]" /></td>
                  <td className="px-3.5 py-4 text-right"><div className="ml-auto h-4 w-24 rounded bg-[#F1F5F9]" /></td>
                  <td className="px-3.5 py-4"><div className="h-5 w-16 rounded-full bg-[#F1F5F9]" /></td>
                  <td className="px-3.5 py-4 text-right"><div className="ml-auto h-4 w-20 rounded bg-[#F1F5F9]" /></td>
                </tr>
              ))
            ) : lenders.length === 0 ? (
              <tr>
                <td colSpan={8} className="px-3.5 py-12 text-center">
                  <div className="mx-auto flex max-w-sm flex-col items-center">
                    <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#F1F5F9] text-[#64748B]">
                      <Landmark className="h-5 w-5" />
                    </div>
                    <p className="mt-3 text-sm font-semibold text-[#0F172A]">
                      No lenders found
                    </p>
                    <p className="mt-1 text-xs text-[#64748B]">
                      No lending partners match your current search or filter settings.
                    </p>
                    {onClearFilters && (
                      <button
                        type="button"
                        onClick={onClearFilters}
                        className="mt-4 cursor-pointer rounded-lg border border-[#E2E8F0] bg-[#FFFFFF] px-3.5 py-1.5 text-xs font-semibold text-[#1D4ED8] hover:bg-[#EFF6FF]"
                      >
                        Clear Filters
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ) : (
              lenders.map((lender, idx) => (
                <tr
                  key={lender.lenderId || lender._id}
                  onClick={() => onView(lender)}
                  className="cursor-pointer transition duration-150 ease-out hover:bg-[#F8FAFC]"
                >
                  <td className="px-3.5 py-3.5 text-[13px] font-medium text-[#64748B] tabular-nums whitespace-nowrap">
                    {(currentPage - 1) * pageSize + idx + 1}
                  </td>
                  <td className="px-3.5 py-3.5 font-mono text-[13px] font-medium text-[#1D4ED8] whitespace-nowrap">
                    {lender.lenderCode || '—'}
                  </td>
                  <td className="px-3.5 py-3.5 text-[13px] font-semibold text-[#0F172A] whitespace-nowrap">
                    {lender.lenderName}
                  </td>
                  <td className="px-3.5 py-3.5 whitespace-nowrap">
                    <p className="text-[12.5px] font-medium text-[#334155]">
                      {lender.email || '—'}
                    </p>
                    <p className="text-[11.5px] text-[#64748B] tabular-nums">
                      {lender.phone || '—'}
                    </p>
                  </td>
                  <td className="px-3.5 py-3.5 text-right text-[13px] font-semibold text-[#0F172A] tabular-nums whitespace-nowrap">
                    {lender.associatedOrders ?? 0}
                  </td>
                  <td className="px-3.5 py-3.5 text-right text-[13px] font-semibold text-[#0F172A] tabular-nums whitespace-nowrap">
                    {formatINR(lender.totalOrderValue)}
                  </td>
                  <td className="px-3.5 py-3.5 whitespace-nowrap">
                    <StatusBadge status={lender.status} />
                  </td>
                  <td className="px-3.5 py-3.5 text-right whitespace-nowrap">
                    <div className="inline-flex items-center justify-end gap-1">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onView(lender);
                        }}
                        title="View Lender Details"
                        aria-label={`View ${lender.lenderName}`}
                        className="cursor-pointer rounded-lg p-1.5 text-[#64748B] hover:bg-[#EFF6FF] hover:text-[#1D4ED8]"
                      >
                        <Eye className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onEdit(lender);
                        }}
                        title="Edit Lender"
                        aria-label={`Edit ${lender.lenderName}`}
                        className="cursor-pointer rounded-lg p-1.5 text-[#64748B] hover:bg-[#EFF6FF] hover:text-[#1D4ED8]"
                      >
                        <Pencil className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onDeactivate(lender);
                        }}
                        title="Deactivate Lender"
                        aria-label={`Deactivate ${lender.lenderName}`}
                        className="cursor-pointer rounded-lg p-1.5 text-[#64748B] hover:bg-[#FEE2E2] hover:text-[#DC2626]"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <Pagination
        currentPage={currentPage}
        totalItems={totalEntries}
        pageSize={pageSize}
        onPageChange={onPageChange}
        disabled={isLoading}
      />
    </section>
  );
}
