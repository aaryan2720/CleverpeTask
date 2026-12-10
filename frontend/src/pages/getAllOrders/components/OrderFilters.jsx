import { Search, ChevronDown } from 'lucide-react';

const STATUS_OPTIONS = ['All Statuses', 'Completed', 'Processing', 'Pending', 'Cancelled'];
const TIME_OPTIONS = ['All Time', 'Today', 'Last 7 Days', 'Last 30 Days'];

export default function OrderFilters({
  draftFilters,
  merchants,
  onChange,
  onApply,
  onClear,
}) {
  const handleKeyDown = (e) => {
    if (e.key === 'Enter') onApply();
  };

  return (
    <section className="flex flex-col gap-[12px] rounded-[12px] border border-[#e2e8f0] bg-white p-[13px] shadow-[0px_1px_1px_#0000000d]">
      {/* Row 1 */}
      <div className="grid grid-cols-1 gap-[12px] md:grid-cols-3">
        <label className="flex flex-col gap-[4px] md:col-span-2">
          <span className="text-[12px] font-medium leading-[16px] tracking-[0.2px] text-[#0f172a]">
            Search Order
          </span>
          <div className="relative flex items-center">
            <Search className="pointer-events-none absolute left-[12px] size-[16px] text-[#64748b]" />
            <input
              type="text"
              value={draftFilters.search}
              onChange={(e) => onChange('search', e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Search by order id, customer name, merchant name ,etc"
              className="h-[36px] w-full rounded-[8px] border border-[#e2e8f0] bg-white pl-[34px] pr-[13px] text-[13px] text-[#0f172a] placeholder:text-[#475569] focus:border-[#1d4ed8] focus:outline-none"
            />
          </div>
        </label>

        <label className="flex flex-col gap-[4px]">
          <span className="text-[12px] font-medium leading-[16px] tracking-[0.2px] text-[#0f172a]">
            Order ID
          </span>
          <input
            type="text"
            value={draftFilters.orderId}
            onChange={(e) => onChange('orderId', e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="e.g. CP-89421"
            className="h-[36px] w-full rounded-[8px] border border-[#e2e8f0] bg-white px-[13px] font-mono text-[12px] font-medium text-[#0f172a] placeholder:text-[#475569] focus:border-[#1d4ed8] focus:outline-none"
          />
        </label>
      </div>

      {/* Row 2 */}
      <div className="grid grid-cols-1 gap-[8px] sm:grid-cols-2 lg:grid-cols-5">
        <div className="relative">
          <select
            value={draftFilters.status}
            onChange={(e) => onChange('status', e.target.value)}
            className="h-[36px] w-full appearance-none rounded-[8px] border border-[#e2e8f0] bg-white pl-[13px] pr-[34px] text-[13px] text-[#0f172a] focus:border-[#1d4ed8] focus:outline-none cursor-pointer"
          >
            {STATUS_OPTIONS.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
          <ChevronDown className="pointer-events-none absolute right-[12px] top-1/2 size-[16px] -translate-y-1/2 text-[#64748b]" />
        </div>

        <div className="relative">
          <select
            value={draftFilters.merchant}
            onChange={(e) => onChange('merchant', e.target.value)}
            className="h-[36px] w-full appearance-none rounded-[8px] border border-[#e2e8f0] bg-white pl-[13px] pr-[34px] text-[13px] text-[#0f172a] focus:border-[#1d4ed8] focus:outline-none cursor-pointer"
          >
            <option value="All Merchants">All Merchants</option>
            {merchants.map((m) => (
              <option key={m} value={m}>
                {m}
              </option>
            ))}
          </select>
          <ChevronDown className="pointer-events-none absolute right-[12px] top-1/2 size-[16px] -translate-y-1/2 text-[#64748b]" />
        </div>

        <div className="relative">
          <select
            value={draftFilters.timeRange}
            onChange={(e) => onChange('timeRange', e.target.value)}
            className="h-[36px] w-full appearance-none rounded-[8px] border border-[#e2e8f0] bg-white pl-[13px] pr-[34px] text-[13px] text-[#0f172a] focus:border-[#1d4ed8] focus:outline-none cursor-pointer"
          >
            {TIME_OPTIONS.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
          <ChevronDown className="pointer-events-none absolute right-[12px] top-1/2 size-[16px] -translate-y-1/2 text-[#64748b]" />
        </div>

        <button
          type="button"
          onClick={onApply}
          className="flex h-[36px] items-center justify-center rounded-[8px] bg-[#1d4ed8] px-[12px] text-[14px] font-medium text-white transition-colors hover:bg-[#0037b0] cursor-pointer"
        >
          Apply Filters
        </button>

        <button
          type="button"
          onClick={onClear}
          className="flex h-[36px] items-center justify-center rounded-[8px] border border-[#e2e8f0] bg-white px-[13px] text-[14px] font-medium text-[#0f172a] transition-colors hover:bg-[#f8fafc] cursor-pointer"
        >
          Clear Filters
        </button>
      </div>
    </section>
  );
}
