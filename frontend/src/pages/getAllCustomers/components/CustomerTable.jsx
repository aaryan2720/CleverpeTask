import {
  ChevronLeft,
  ChevronRight,
  Eye,
  Pencil,
  Trash2,
  Users,
} from "lucide-react";
import { formatDisplayDate } from "../../../utils/dateUtils";

function getInitials(name = "") {
  const parts = name.trim().split(/\s+/);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }
  return (name.slice(0, 2) || "CU").toUpperCase();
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
  const totalPages = Math.max(1, Math.ceil(totalEntries / pageSize));
  const safePage = Math.min(currentPage, totalPages);
  const showingFrom = totalEntries === 0 ? 0 : (safePage - 1) * pageSize + 1;
  const showingTo = Math.min(safePage * pageSize, totalEntries);

  return (
    <section
      aria-label="Customers directory"
      className="overflow-hidden rounded-[10px] border border-[#E2E8F0] bg-[#FFFFFF] shadow-[0_1px_3px_rgba(15,23,42,0.04)]"
    >
      <div className="overflow-x-auto">
        <table className="w-full min-w-[820px] border-collapse text-left">
          <thead>
            <tr className="border-b border-[#E2E8F0] bg-[#F8FAFC]">
              <th className="px-5 py-3.5 text-[11px] font-semibold tracking-[0.04em] text-[#64748B] uppercase">
                Customer ID
              </th>
              <th className="px-5 py-3.5 text-[11px] font-semibold tracking-[0.04em] text-[#64748B] uppercase">
                Customer Name
              </th>
              <th className="px-5 py-3.5 text-[11px] font-semibold tracking-[0.04em] text-[#64748B] uppercase">
                Contact
              </th>
              <th className="px-5 py-3.5 text-[11px] font-semibold tracking-[0.04em] text-[#64748B] uppercase">
                City
              </th>
              <th className="px-5 py-3.5 text-[11px] font-semibold tracking-[0.04em] text-[#64748B] uppercase">
                Date Joined
              </th>
              <th className="px-5 py-3.5 text-center text-[11px] font-semibold tracking-[0.04em] text-[#64748B] uppercase">
                Total Orders
              </th>
              <th className="px-5 py-3.5 text-right text-[11px] font-semibold tracking-[0.04em] text-[#64748B] uppercase">
                Actions
              </th>
            </tr>
          </thead>

          <tbody className="divide-y divide-[#E2E8F0]">
            {isLoading ? (
              Array.from({ length: 6 }).map((_, idx) => (
                <tr key={idx} className="animate-pulse">
                  <td className="px-5 py-3.5">
                    <div className="h-4 w-20 rounded bg-[#F1F5F9]" />
                  </td>
                  <td className="px-5 py-3.5">
                    <div className="h-4 w-36 rounded bg-[#F1F5F9]" />
                  </td>
                  <td className="px-5 py-3.5">
                    <div className="h-4 w-28 rounded bg-[#F1F5F9]" />
                  </td>
                  <td className="px-5 py-3.5">
                    <div className="h-4 w-20 rounded bg-[#F1F5F9]" />
                  </td>
                  <td className="px-5 py-3.5">
                    <div className="h-4 w-24 rounded bg-[#F1F5F9]" />
                  </td>
                  <td className="px-5 py-3.5 text-center">
                    <div className="mx-auto h-4 w-8 rounded bg-[#F1F5F9]" />
                  </td>
                  <td className="px-5 py-3.5 text-right">
                    <div className="ml-auto h-4 w-20 rounded bg-[#F1F5F9]" />
                  </td>
                </tr>
              ))
            ) : customers.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-6 py-14 text-center">
                  <div className="mx-auto flex max-w-sm flex-col items-center">
                    <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#F1F5F9] text-[#64748B]">
                      <Users className="h-5 w-5" />
                    </div>
                    <p className="mt-3 text-sm font-semibold text-[#0F172A]">
                      No customers found
                    </p>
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
              customers.map((customer) => {
                const isActive = customer.status === "Active";
                return (
                <tr
  key={customer.customerId || customer._id}
  onClick={() => onView(customer)}
  className="cursor-pointer transition duration-150 ease-out hover:bg-[#F8FAFC]"
>

                    <td className="px-5 py-3.5 font-mono text-[13px] font-medium text-[#334155] whitespace-nowrap">
                      {customer.customerId}
                    </td>

                    <td className="px-5 py-3.5 whitespace-nowrap">
                      <div className="flex items-center gap-2.5">
                        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#EFF6FF] text-[11px] font-semibold text-[#1D4ED8]">
                          {getInitials(customer.fullName)}
                        </span>
                        <span className="text-[13px] font-medium text-[#0F172A]">
                          {customer.fullName}
                        </span>
                        <span
                          title={customer.status}
                          className={`h-2 w-2 rounded-full ${
                            isActive ? "bg-[#15803D]" : "bg-[#94A3B8]"
                          }`}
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
<div
  onClick={(e) => e.stopPropagation()}
  className="inline-flex items-center justify-end gap-1"
>
                        <button
                          type="button"
                          onClick={() => onView(customer)}
                          title="View Details"
                          aria-label={`View ${customer.fullName}`}
                          className="cursor-pointer rounded-lg p-1.5 text-[#64748B] transition duration-150 ease-out hover:bg-[#EFF6FF] hover:text-[#1D4ED8]"
                        >
                          <Eye className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onEdit(customer)}
                          title="Edit Customer"
                          aria-label={`Edit ${customer.fullName}`}
                          className="cursor-pointer rounded-lg p-1.5 text-[#64748B] transition duration-150 ease-out hover:bg-[#EFF6FF] hover:text-[#1D4ED8]"
                        >
                          <Pencil className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onDelete(customer)}
                          title="Delete Customer"
                          aria-label={`Delete ${customer.fullName}`}
                          className="cursor-pointer rounded-lg p-1.5 text-[#64748B] transition duration-150 ease-out hover:bg-[#FEE2E2] hover:text-[#B91C1C]"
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

      {/* Pagination Footer */}
      <div className="flex flex-col items-center justify-between gap-3 border-t border-[#E2E8F0] px-5 py-3.5 sm:flex-row">
        <p className="text-xs text-[#64748B] tabular-nums">
          Showing{" "}
          <span className="font-semibold text-[#0F172A]">
            {showingFrom}–{showingTo}
          </span>{" "}
          of{" "}
          <span className="font-semibold text-[#0F172A]">{totalEntries}</span>{" "}
          customers
        </p>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            disabled={safePage <= 1 || isLoading}
            onClick={() => onPageChange(Math.max(1, safePage - 1))}
            className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-[#E2E8F0] bg-[#FFFFFF] px-2.5 py-1.5 text-xs font-medium text-[#334155] transition duration-150 ease-out hover:bg-[#F8FAFC] disabled:cursor-not-allowed disabled:opacity-50"
          >
            <ChevronLeft className="h-3.5 w-3.5" />
            <span>Previous</span>
          </button>

          {Array.from({ length: totalPages }).map((_, idx) => {
            const pageNum = idx + 1;
            const isCurrent = pageNum === safePage;
            return (
              <button
                key={pageNum}
                type="button"
                onClick={() => onPageChange(pageNum)}
                aria-current={isCurrent ? "page" : undefined}
                className={`h-8 min-w-[32px] cursor-pointer rounded-lg px-2.5 text-xs font-semibold tabular-nums transition duration-150 ease-out ${
                  isCurrent
                    ? "bg-[#1D4ED8] text-white"
                    : "border border-[#E2E8F0] bg-[#FFFFFF] text-[#334155] hover:bg-[#F8FAFC]"
                }`}
              >
                {pageNum}
              </button>
            );
          })}

          <button
            type="button"
            disabled={safePage >= totalPages || isLoading}
            onClick={() => onPageChange(Math.min(totalPages, safePage + 1))}
            className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-[#E2E8F0] bg-[#FFFFFF] px-2.5 py-1.5 text-xs font-medium text-[#334155] transition duration-150 ease-out hover:bg-[#F8FAFC] disabled:cursor-not-allowed disabled:opacity-50"
          >
            <span>Next</span>
            <ChevronRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </section>
  );
}
