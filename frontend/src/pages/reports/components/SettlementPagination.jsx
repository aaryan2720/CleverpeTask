import { ChevronLeft, ChevronRight } from 'lucide-react';

function getPageWindow(current, total) {
  if (total <= 5) return Array.from({ length: total }, (_, i) => i + 1);
  if (current <= 3) return [1, 2, 3, 4, 5];
  if (current >= total - 2) return [total - 4, total - 3, total - 2, total - 1, total];
  return [current - 2, current - 1, current, current + 1, current + 2];
}

export default function SettlementPagination({
  page,
  rowsPerPage,
  totalItems,
  onPageChange,
}) {
  const totalPages = Math.max(1, Math.ceil(totalItems / rowsPerPage));
  const start = totalItems === 0 ? 0 : (page - 1) * rowsPerPage + 1;
  const end = Math.min(page * rowsPerPage, totalItems);
  const pages = getPageWindow(page, totalPages);

  return (
    <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[#e2e8f0] bg-[#f8fafc] px-[16px] pt-[13px] pb-[12px]">
      <p className="text-[13px] font-normal leading-[18px] text-[#475569]">
        Showing {start}–{end} of {totalItems} records
      </p>

      <nav className="flex items-center gap-[4px]" aria-label="Reports Pagination">
        <button
          type="button"
          disabled={page <= 1}
          onClick={() => onPageChange(page - 1)}
          className="inline-flex items-center gap-[4px] rounded-[8px] border border-[#e2e8f0] bg-white px-[13px] py-[5px] text-[12px] font-medium leading-[16px] tracking-[0.2px] text-[#475569] hover:bg-[#f1f5f9] disabled:opacity-50 cursor-pointer disabled:cursor-not-allowed"
        >
          <ChevronLeft className="size-[14px]" />
          <span>Previous</span>
        </button>

        {pages.map((p) => (
          <button
            key={p}
            type="button"
            onClick={() => onPageChange(p)}
            className={`flex size-[32px] items-center justify-center rounded-[8px] text-[12px] font-medium leading-[16px] tracking-[0.2px] cursor-pointer ${
              p === page
                ? 'bg-[#1d4ed8] text-white'
                : 'border border-[#e2e8f0] bg-white text-[#0f172a] hover:bg-[#f1f5f9]'
            }`}
          >
            {p}
          </button>
        ))}

        <button
          type="button"
          disabled={page >= totalPages}
          onClick={() => onPageChange(page + 1)}
          className="inline-flex items-center gap-[4px] rounded-[8px] border border-[#e2e8f0] bg-white px-[13px] py-[5px] text-[12px] font-medium leading-[16px] tracking-[0.2px] text-[#0f172a] hover:bg-[#f1f5f9] disabled:opacity-50 cursor-pointer disabled:cursor-not-allowed"
        >
          <span>Next</span>
          <ChevronRight className="size-[14px]" />
        </button>
      </nav>
    </div>
  );
}
