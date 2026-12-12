import { Eye, Pencil, Trash2, Users } from 'lucide-react';
import Pagination from '../../../components/Pagination';
import { formatDisplayDate } from '../../../utils/dateUtils';

function getInitials(name = '') {
  const parts = name.trim().split(/\s+/);
  return parts.length >= 2
    ? `${parts[0][0]}${parts[1][0]}`.toUpperCase()
    : (name.slice(0, 2) || 'CU').toUpperCase();
}

export default function CustomerTable({
  customers = [],
  totalEntries = 0,
  currentPage = 1,
  pageSize = 10,
  isLoading = false,
  onPageChange,
  onView,
  onEdit,
  onDelete,
  onResetFilters,
}) {
  return (
    <section
      aria-label="Customers directory"
      className="overflow-hidden rounded-[10px] border border-[#E2E8F0] bg-[#FFFFFF] shadow-[0_1px_3px_rgba(15,23,42,0.04)]"
    >
      <div className="overflow-x-auto">
        <table className="w-full min-w-[820px] border-collapse text-left">
          <thead>
            <tr className="border-b border-[#E2E8F0] bg-[#F8FAFC] text-[11px] font-semibold tracking-[0.04em] text-[#64748B] uppercase">
              <th className="px-5 py-3.5">Sr. No.</th>
              <th className="px-5 py-3.5">Customer Name</th>
              <th className="px-5 py-3.5">Contact</th>
              <th className="px-5 py-3.5">City</th>
              <th className="px-5 py-3.5">Date Joined</th>
              <th className="px-5 py-3.5 text-center">Total Orders</th>
              <th className="px-5 py-3.5 text-right">Actions</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-[#E2E8F0]">
            {isLoading ? (
              Array.from({ length: 6 }).map((_, idx) => (
                <tr key={idx} className="animate-pulse">
                  {Array.from({ length: 7 }).map((__, cIdx) => (
                    <td key={cIdx} className="px-5 py-3.5">
                      <div className="h-4 w-24 rounded bg-[#F1F5F9]" />
                    </td>
                  ))}
                </tr>
              ))
            ) : customers.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-6 py-14 text-center">
                  <div className="mx-auto flex max-w-sm flex-col items-center">
                    <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#F1F5F9] text-[#64748B]">
                      <Users className="h-5 w-5" />
                    </div>
                    <p className="mt-3 text-sm font-semibold text-[#0F172A]">No customers found</p>
                    <p className="mt-1 text-xs text-[#64748B]">
                      No customers match your current search or filter settings.
                    </p>
                    {onResetFilters && (
                      <button
                        type="button"
                        onClick={onResetFilters}
                        className="mt-4 cursor-pointer rounded-lg border border-[#E2E8F0] bg-[#FFFFFF] px-3.5 py-2 text-xs font-semibold text-[#1D4ED8] hover:bg-[#EFF6FF]"
                      >
                        Clear Filters
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ) : (
              customers.map((customer, idx) => {
                const isActive = customer.status === 'Active';
                const srNo = (currentPage - 1) * pageSize + idx + 1;
                return (
                  <tr
                    key={customer.customerId || customer._id}
                    onClick={() => onView(customer)}
                    className="cursor-pointer transition duration-150 ease-out hover:bg-[#F8FAFC]"
                  >
                    <td className="px-5 py-3.5 text-[13px] font-medium text-[#64748B] tabular-nums whitespace-nowrap">
                      {srNo}
                    </td>
                    <td className="px-5 py-3.5 whitespace-nowrap">
                      <div className="flex items-center gap-2.5">
                        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#EFF6FF] text-[11px] font-semibold text-[#1D4ED8]">
                          {getInitials(customer.fullName)}
                        </span>
                        <span className="text-[13px] font-medium text-[#0F172A]">{customer.fullName}</span>
                        <span
                          title={customer.status}
                          className={`h-2 w-2 rounded-full ${isActive ? 'bg-[#15803D]' : 'bg-[#94A3B8]'}`}
                        />
                      </div>
                    </td>
                    <td className="px-5 py-3.5 text-[13px] text-[#475569] tabular-nums whitespace-nowrap">
                      {customer.phone}
                    </td>
                    <td className="px-5 py-3.5 text-[13px] text-[#475569] whitespace-nowrap">
                      {customer.city}
                    </td>
                    <td className="px-5 py-3.5 text-[13px] text-[#64748B] tabular-nums whitespace-nowrap">
                      {formatDisplayDate(customer.registrationDate)}
                    </td>
                    <td className="px-5 py-3.5 text-center text-[13px] font-semibold text-[#0F172A] tabular-nums whitespace-nowrap">
                      {customer.totalOrders ?? 0}
                    </td>
                    <td className="px-5 py-3.5 text-right whitespace-nowrap">
                      <div onClick={(e) => e.stopPropagation()} className="inline-flex items-center justify-end gap-1">
                        <button
                          type="button"
                          onClick={() => onView(customer)}
                          title="View Details"
                          className="cursor-pointer rounded-lg p-1.5 text-[#64748B] hover:bg-[#EFF6FF] hover:text-[#1D4ED8]"
                        >
                          <Eye className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onEdit(customer)}
                          title="Edit Customer"
                          className="cursor-pointer rounded-lg p-1.5 text-[#64748B] hover:bg-[#EFF6FF] hover:text-[#1D4ED8]"
                        >
                          <Pencil className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onDelete(customer)}
                          title="Delete Customer"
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
