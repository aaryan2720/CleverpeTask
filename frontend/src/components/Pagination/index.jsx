import { ChevronLeft, ChevronRight } from 'lucide-react';

export default function Pagination({
  currentPage = 1,
  totalItems = 0,
  pageSize = 8,
  onPageChange,
  disabled = false,
}) {
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  const safePage = Math.min(Math.max(1, currentPage), totalPages);
  const showingFrom = totalItems === 0 ? 0 : (safePage - 1) * pageSize + 1;
  const showingTo = Math.min(safePage * pageSize, totalItems);

  return (
    <div className="flex flex-col items-center justify-between gap-3 border-t border-[#E2E8F0] px-6 py-3.5 sm:flex-row">
      <p className="text-xs text-[#64748B] tabular-nums">
        Showing <span className="font-semibold text-[#0F172A]">{showingFrom}</span>{' '}
        to <span className="font-semibold text-[#0F172A]">{showingTo}</span> of{' '}
        <span className="font-semibold text-[#0F172A]">{totalItems}</span>{' '}
        entries
      </p>

      <div className="flex items-center gap-1.5">
        <button
          type="button"
          disabled={safePage <= 1 || disabled}
          onClick={() => onPageChange?.(Math.max(1, safePage - 1))}
          className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-[#E2E8F0] bg-[#FFFFFF] px-2.5 py-1.5 text-xs font-medium text-[#334155] transition duration-150 ease-out hover:bg-[#F8FAFC] disabled:cursor-not-allowed disabled:opacity-50"
        >
          <ChevronLeft className="h-3.5 w-3.5" />
          <span>Previous</span>
        </button>

        {Array.from({ length: totalPages }).map((_, idx) => {
          const pageNumber = idx + 1;
          const isCurrent = pageNumber === safePage;
          return (
            <button
              key={pageNumber}
              type="button"
              disabled={disabled}
              onClick={() => onPageChange?.(pageNumber)}
              aria-current={isCurrent ? 'page' : undefined}
              className={`h-8 min-w-[32px] cursor-pointer rounded-lg px-2.5 text-xs font-semibold tabular-nums transition duration-150 ease-out ${
                isCurrent
                  ? 'bg-[#1D4ED8] text-white'
                  : 'border border-[#E2E8F0] bg-[#FFFFFF] text-[#334155] hover:bg-[#F8FAFC]'
              }`}
            >
              {pageNumber}
            </button>
          );
        })}

        <button
          type="button"
          disabled={safePage >= totalPages || disabled}
          onClick={() => onPageChange?.(Math.min(totalPages, safePage + 1))}
          className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-[#E2E8F0] bg-[#FFFFFF] px-2.5 py-1.5 text-xs font-medium text-[#334155] transition duration-150 ease-out hover:bg-[#F8FAFC] disabled:cursor-not-allowed disabled:opacity-50"
        >
          <span>Next</span>
          <ChevronRight className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
}
