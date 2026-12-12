import { Eye, Pencil, Store, Trash2 } from 'lucide-react';
import Pagination from '../../../components/Pagination';
import { formatDisplayDate } from '../../../utils/dateUtils';

export default function MerchantTable({
  merchants = [],
  totalEntries = 0,
  currentPage = 1,
  pageSize = 8,
  isLoading = false,
  onPageChange,
  onView,
  onEdit,
  onDelete,
  onClearFilters,
}) {
  return (
    <section
      aria-label="All merchants table"
      className="overflow-hidden rounded-[10px] border border-[#E2E8F0] bg-[#FFFFFF] shadow-[0_1px_3px_rgba(15,23,42,0.04)]"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E2E8F0] px-5 py-4">
        <h2 className="text-[15px] font-semibold text-[#0F172A]">All Merchants</h2>
        <span className="text-xs text-[#64748B]">Registered businesses across India</span>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-left">
          <thead>
            <tr className="border-b border-[#E2E8F0] bg-[#F8FAFC] text-[11px] font-semibold tracking-[0.04em] text-[#64748B] uppercase">
              <th className="px-3.5 py-3">Sr. No.</th>
              <th className="px-3.5 py-3">Merchant Name</th>
              <th className="px-3.5 py-3">Category</th>
              <th className="px-3.5 py-3">Contact Person</th>
              <th className="px-3.5 py-3">City</th>
              <th className="px-3.5 py-3">Date Joined</th>
              <th className="px-3.5 py-3">Status</th>
              <th className="px-3.5 py-3 text-right">Actions</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-[#E2E8F0]">
            {isLoading ? (
              Array.from({ length: 6 }).map((_, idx) => (
                <tr key={idx} className="animate-pulse">
                  {Array.from({ length: 8 }).map((__, cIdx) => (
                    <td key={cIdx} className="px-3.5 py-4">
                      <div className="h-4 w-20 rounded bg-[#F1F5F9]" />
                    </td>
                  ))}
                </tr>
              ))
            ) : merchants.length === 0 ? (
              <tr>
                <td colSpan={8} className="px-5 py-12 text-center">
                  <div className="mx-auto flex max-w-sm flex-col items-center">
                    <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#F1F5F9] text-[#64748B]">
                      <Store className="h-5 w-5" />
                    </div>
                    <p className="mt-3 text-sm font-semibold text-[#0F172A]">No merchants found</p>
                    <p className="mt-1 text-xs text-[#64748B]">
                      No merchants match your current search or filter settings.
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
              merchants.map((merchant, idx) => {
                const isActive = merchant.status === 'Active';
                const srNo = (currentPage - 1) * pageSize + idx + 1;
                return (
                  <tr
                    key={merchant.merchantId || merchant._id}
                    onClick={() => onView(merchant)}
                    className="cursor-pointer transition duration-150 ease-out hover:bg-[#F8FAFC]"
                  >
                    <td className="px-3.5 py-3.5 text-[13px] font-medium text-[#64748B] tabular-nums whitespace-nowrap">
                      {srNo}
                    </td>
                    <td className="px-3.5 py-3.5 text-[13px] font-semibold text-[#0F172A]">
                      {merchant.businessName}
                    </td>
                    <td className="px-3.5 py-3.5 text-[13px] text-[#475569]">
                      {merchant.businessCategory}
                    </td>
                    <td className="px-3.5 py-3.5 text-[13px] text-[#334155]">
                      {merchant.ownerName}
                    </td>
                    <td className="px-3.5 py-3.5 text-[13px] text-[#475569] whitespace-nowrap">
                      {merchant.city}
                    </td>
                    <td className="px-3.5 py-3.5 text-[13px] text-[#64748B] tabular-nums whitespace-nowrap">
                      {formatDisplayDate(merchant.registrationDate)}
                    </td>
                    <td className="px-3.5 py-3.5 whitespace-nowrap">
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[12px] font-medium ${
                          isActive ? 'bg-[#DCFCE7] text-[#166534]' : 'bg-[#F1F5F9] text-[#475569]'
                        }`}
                      >
                        <span className={`h-1.5 w-1.5 rounded-full ${isActive ? 'bg-[#15803D]' : 'bg-[#64748B]'}`} />
                        <span>{merchant.status}</span>
                      </span>
                    </td>
                    <td className="px-3.5 py-3.5 text-right whitespace-nowrap">
                      <div onClick={(e) => e.stopPropagation()} className="inline-flex items-center justify-end gap-0.5">
                        <button
                          type="button"
                          onClick={() => onView(merchant)}
                          title="View Merchant"
                          className="cursor-pointer rounded-lg p-1.5 text-[#64748B] hover:bg-[#EFF6FF] hover:text-[#1D4ED8]"
                        >
                          <Eye className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onEdit(merchant)}
                          title="Edit Merchant"
                          className="cursor-pointer rounded-lg p-1.5 text-[#64748B] hover:bg-[#EFF6FF] hover:text-[#1D4ED8]"
                        >
                          <Pencil className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onDelete(merchant)}
                          title="Delete Merchant"
                          className="cursor-pointer rounded-lg p-1.5 text-[#64748B] hover:bg-[#FEF2F2] hover:text-[#DC2626]"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })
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
