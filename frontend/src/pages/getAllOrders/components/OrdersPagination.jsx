import { ChevronDown } from 'lucide-react';

function getPageWindow(current, total) {
  if (total <= 5) return Array.from({ length: total }, (_, i) => i + 1);
  if (current <= 3) return [1, 2, 3, 4, 5];
  if (current >= total - 2) return [total - 4, total - 3, total - 2, total - 1, total];
  return [current - 2, current - 1, current, current + 1, current + 2];
}

export default function OrdersPagination({
  page,
  rowsPerPage,
  totalItems,
  onPageChange,
  onRowsChange,
}) {
  const totalPages = Math.max(1, Math.ceil(totalItems / rowsPerPage));
  const start = totalItems === 0 ? 0 : (page - 1) * rowsPerPage + 1;
  const end = Math.min(page * rowsPerPage, totalItems);
  const pages = getPageWindow(page, totalPages);

  return (
    <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[#e2e8f0] px-[24px] pt-[17px] pb-[16px]">
      <div className="flex items-center gap-[16px]">
        <p className="text-[13px] font-normal leading-[18px] text-[#475569]">
          Showing {start} to {end} of {totalItems} orders
        </p>

        <label className="flex items-center gap-[6px]">
          <span className="text-[13px] font-normal leading-[18px] text-[#475569]">Rows:</span>
          <div className="relative">
            <select
              value={rowsPerPage}
              onChange={(e) => onRowsChange(Number(e.target.value))}
              className="h-[28px] appearance-none rounded-[8px] border border-[#e2e8f0] bg-white pl-[10px] pr-[26px] text-[13px] text-[#0f172a] focus:border-[#1d4ed8] focus:outline-none cursor-pointer"
            >
              {[8, 10, 15, 25].map((n) => (
                <option key={n} value={n}>
                  {n}
                </option>
              ))}
            </select>
            <ChevronDown className="pointer-events-none absolute right-[8px] top-1/2 size-[14px] -translate-y-1/2 text-[#64748b]" />
          </div>
        </label>
      </div>

      <nav className="flex items-center gap-[4px]" aria-label="Pagination">
        <button
          type="button"
          disabled={page <= 1}
          onClick={() => onPageChange(page - 1)}
          className="rounded-[8px] border border-[#e2e8f0] bg-[#f8fafc] px-[10px] py-[6px] text-[12px] font-medium leading-[16px] tracking-[0.12px] text-[#64748b] transition-colors hover:bg-[#f1f5f9] disabled:opacity-50 cursor-pointer disabled:cursor-not-allowed"
        >
          Previous
        </button>

        {pages.map((p) => (
          <button
            key={p}
            type="button"
            onClick={() => onPageChange(p)}
            className={`flex size-[32px] items-center justify-center rounded-[8px] text-[12px] font-medium leading-[16px] tracking-[0.12px] transition-colors cursor-pointer ${
              p === page
                ? 'bg-[#1d4ed8] text-white'
                : 'border border-[#e2e8f0] bg-white text-[#475569] hover:bg-[#f8fafc]'
            }`}
          >
            {p}
          </button>
        ))}

        <button
          type="button"
          disabled={page >= totalPages}
          onClick={() => onPageChange(page + 1)}
          className="rounded-[8px] border border-[#e2e8f0] bg-white px-[10px] py-[6px] text-[12px] font-medium leading-[16px] tracking-[0.12px] text-[#475569] transition-colors hover:bg-[#f8fafc] disabled:opacity-50 cursor-pointer disabled:cursor-not-allowed"
        >
          Next
        </button>
      </nav>
    </div>
  );
}
