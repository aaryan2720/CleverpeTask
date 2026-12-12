import { useEffect, useRef, useState } from 'react';
import { Calendar, Check, ChevronDown, ChevronRight, Search } from 'lucide-react';
import Button from '../../../components/Button';
import CustomDateCalendar from '../../../components/CustomDateCalendar';

const STATUS_OPTIONS = ['All Status', 'Completed', 'Processing', 'Pending', 'Cancelled'];
const TIME_PRESETS = ['All Time', 'Today', 'This Week', 'This Month'];

const SELECT_CLS =
  'h-[36px] w-full appearance-none rounded-[8px] border border-[#e2e8f0] bg-white pl-[13px] pr-[34px] text-[13px] text-[#0f172a] focus:border-[#1d4ed8] focus:outline-none cursor-pointer';

function toIsoDate(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export default function OrderFilters({
  draftFilters,
  merchants = [],
  onChange,
  onApply,
  onClear,
}) {
  const [timeMenuOpen, setTimeMenuOpen] = useState(false);
  const [calendarOpen, setCalendarOpen] = useState(false);
  const timeRef = useRef(null);

  useEffect(() => {
    const handleOutside = (e) => {
      if (timeRef.current && !timeRef.current.contains(e.target)) {
        setTimeMenuOpen(false);
        setCalendarOpen(false);
      }
    };
    const handleEsc = (e) => {
      if (e.key === 'Escape') {
        setTimeMenuOpen(false);
        setCalendarOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleEsc);
    };
  }, []);

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') onApply();
  };

  const initialStart = draftFilters.customStart
    ? new Date(`${draftFilters.customStart}T00:00:00`)
    : new Date(2026, 11, 1);
  const initialEnd = draftFilters.customEnd
    ? new Date(`${draftFilters.customEnd}T00:00:00`)
    : new Date(2026, 11, 10);

  return (
    <section className="flex flex-col gap-[12px] rounded-[10px] border border-[#e2e8f0] bg-white p-4 shadow-[0_1px_3px_rgba(15,23,42,0.04)]">
      {/* Row 1: Search Order (2/3) & Order ID (1/3) */}
      <div className="grid grid-cols-1 gap-[12px] md:grid-cols-3">
        <label className="flex flex-col gap-[4px] md:col-span-2">
          <span className="text-[12px] font-medium text-[#334155]">Search Order</span>
          <div className="relative flex items-center">
            <Search className="pointer-events-none absolute left-[12px] size-[16px] text-[#94a3b8]" />
            <input
              type="text"
              value={draftFilters.search}
              onChange={(e) => onChange('search', e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Search by order ID, customer name, merchant name..."
              className="h-[36px] w-full rounded-[8px] border border-[#e2e8f0] bg-white pl-[34px] pr-[13px] text-[13px] text-[#0f172a] placeholder:text-[#94a3b8] focus:border-[#1d4ed8] focus:outline-none"
            />
          </div>
        </label>

        <label className="flex flex-col gap-[4px]">
          <span className="text-[12px] font-medium text-[#334155]">Order ID</span>
          <input
            type="text"
            value={draftFilters.orderId}
            onChange={(e) => onChange('orderId', e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="e.g. TB-89421"
            className="h-[36px] w-full rounded-[8px] border border-[#e2e8f0] bg-white px-[13px] font-mono text-[12px] font-medium text-[#0f172a] placeholder:text-[#94a3b8] focus:border-[#1d4ed8] focus:outline-none"
          />
        </label>
      </div>

      {/* Row 2: Status, Merchant, Time Range Dropdown + Custom Calendar, Apply & Clear */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
        <div className="relative">
          <select
            aria-label="Filter by order status"
            value={draftFilters.status}
            onChange={(e) => onChange('status', e.target.value)}
            className={SELECT_CLS}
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
            aria-label="Filter by merchant"
            value={draftFilters.merchant}
            onChange={(e) => onChange('merchant', e.target.value)}
            className={SELECT_CLS}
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

        {/* All Time Custom Dropdown */}
        <div className="relative" ref={timeRef}>
          <button
            type="button"
            onClick={() => {
              setTimeMenuOpen((prev) => !prev);
              setCalendarOpen(false);
            }}
            aria-expanded={timeMenuOpen}
            className="flex h-[36px] w-full cursor-pointer items-center justify-between rounded-[8px] border border-[#e2e8f0] bg-white px-[13px] text-[13px] text-[#0f172a] transition hover:border-[#cbd5e1] focus:border-[#1d4ed8] focus:outline-none"
          >
            <span className="inline-flex items-center gap-2 truncate">
              {draftFilters.timeRange === 'Custom' && (
                <Calendar className="size-3.5 shrink-0 text-[#1d4ed8]" />
              )}
              <span>{draftFilters.timeRange || 'All Time'}</span>
            </span>
            <ChevronDown className="size-[16px] shrink-0 text-[#64748b]" />
          </button>

          {timeMenuOpen && !calendarOpen && (
            <div className="absolute left-0 z-30 mt-2 w-48 rounded-[10px] border border-[#e2e8f0] bg-white py-1.5 shadow-[0_10px_25px_rgba(15,23,42,0.1)]">
              {TIME_PRESETS.map((preset) => {
                const isSelected = draftFilters.timeRange === preset;
                return (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => {
                      onChange('timeRange', preset);
                      onChange('customStart', '');
                      onChange('customEnd', '');
                      setTimeMenuOpen(false);
                    }}
                    className={`flex w-full cursor-pointer items-center justify-between px-3.5 py-2 text-left text-[13px] ${
                      isSelected
                        ? 'bg-[#eff6ff] font-semibold text-[#1d4ed8]'
                        : 'text-[#334155] hover:bg-[#f8fafc]'
                    }`}
                  >
                    <span>{preset}</span>
                    {isSelected && <Check className="size-3.5 text-[#1d4ed8]" />}
                  </button>
                );
              })}

              <div className="my-1 border-t border-[#e2e8f0]" />

              <button
                type="button"
                onClick={() => setCalendarOpen(true)}
                className={`flex w-full cursor-pointer items-center justify-between px-3.5 py-2 text-left text-[13px] ${
                  draftFilters.timeRange === 'Custom'
                    ? 'bg-[#eff6ff] font-semibold text-[#1d4ed8]'
                    : 'text-[#334155] hover:bg-[#f8fafc]'
                }`}
              >
                <span className="inline-flex items-center gap-2">
                  <Calendar className="size-3.5" />
                  <span>Custom</span>
                </span>
                <ChevronRight className="size-3.5 text-[#64748b]" />
              </button>
            </div>
          )}

          {calendarOpen && (
            <div className="absolute left-0 z-40 mt-2">
              <CustomDateCalendar
                initialStart={initialStart}
                initialEnd={initialEnd}
                onBackToPresets={() => {
                  setCalendarOpen(false);
                  setTimeMenuOpen(true);
                }}
                onCancel={() => {
                  setCalendarOpen(false);
                  setTimeMenuOpen(false);
                }}
                onApply={(start, end) => {
                  onChange('timeRange', 'Custom');
                  onChange('customStart', toIsoDate(start));
                  onChange('customEnd', toIsoDate(end));
                  setCalendarOpen(false);
                  setTimeMenuOpen(false);
                }}
              />
            </div>
          )}
        </div>

        <Button type="button" variant="primary" onClick={onApply} className="w-full">
          Apply Filters
        </Button>

        <Button type="button" variant="secondary" onClick={onClear} className="w-full">
          Clear Filters
        </Button>
      </div>
    </section>
  );
}
