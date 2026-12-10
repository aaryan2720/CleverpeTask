import { useEffect, useRef, useState } from 'react';
import toast from 'react-hot-toast';
import { Calendar, Check, ChevronDown, ChevronRight } from 'lucide-react';
import CustomDateCalendar from './CustomDateCalendar';

const PRESET_OPTIONS = [
  { value: 'today', label: 'Today' },
  { value: 'week', label: 'This Week' },
  { value: 'month', label: 'This Month' },
];

export default function DashboardHeader({
  dateRange,
  rangeLabel,
  customDates,
  onSelectPreset,
  onApplyCustomRange,
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [customOpen, setCustomOpen] = useState(false);
  const [draftStart, setDraftStart] = useState(customDates?.startDate || '2026-11-10');
  const [draftEnd, setDraftEnd] = useState(customDates?.endDate || '2026-12-10');
  const containerRef = useRef(null);

  useEffect(() => {
    const handleOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setMenuOpen(false);
        setCustomOpen(false);
      }
    };
    const handleEsc = (e) => {
      if (e.key === 'Escape') {
        setMenuOpen(false);
        setCustomOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleEsc);
    };
  }, []);

  const handleApplyRange = (e) => {
    e.preventDefault();
    if (!draftStart || !draftEnd) {
      toast.error('Please select both start and end dates.');
      return;
    }
    if (draftEnd < draftStart) {
      toast.error('End date must be on or after start date.');
      return;
    }
    onApplyCustomRange({ startDate: draftStart, endDate: draftEnd });
    setCustomOpen(false);
    setMenuOpen(false);
    toast.success('Custom date range applied.');
  };

  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <h1 className="text-[24px] leading-[30px] font-bold tracking-[-0.02em] text-[#0F172A]">
          Good morning, Admin!
        </h1>
        <p className="mt-1 text-sm text-[#475569]">
          Here&apos;s what&apos;s happening across your CleverPe platform.
        </p>
      </div>

      <div className="relative self-start sm:self-auto" ref={containerRef}>
        <button
          type="button"
          onClick={() => {
            setMenuOpen((prev) => !prev);
            setCustomOpen(false);
          }}
          aria-expanded={menuOpen}
          aria-haspopup="menu"
          className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-[#E2E8F0] bg-[#FFFFFF] px-3.5 py-2 text-[13px] font-medium text-[#0F172A] shadow-[0_1px_3px_rgba(15,23,42,0.04)] transition duration-150 ease-out hover:border-[#CBD5E1] focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/20"
        >
          <Calendar className="h-4 w-4 text-[#1D4ED8]" />
          <span>{rangeLabel}</span>
          <ChevronDown
            className={`h-4 w-4 text-[#64748B] transition duration-150 ease-out ${
              menuOpen ? 'rotate-180' : ''
            }`}
          />
        </button>

        {menuOpen && (
          <div className="absolute right-0 z-30 mt-2 flex flex-col gap-2 sm:flex-row-reverse sm:items-start">
            <div
              role="menu"
              className="w-44 rounded-[10px] border border-[#E2E8F0] bg-[#FFFFFF] py-1.5 shadow-[0_4px_12px_rgba(15,23,42,0.08)]"
            >
              {PRESET_OPTIONS.map((opt) => {
                const isSelected = dateRange === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      onSelectPreset(opt.value);
                      setMenuOpen(false);
                      setCustomOpen(false);
                    }}
                    className={`flex w-full cursor-pointer items-center justify-between px-3.5 py-2 text-left text-[13px] transition duration-150 ease-out ${
                      isSelected
                        ? 'bg-[#EFF6FF] font-semibold text-[#1D4ED8]'
                        : 'font-medium text-[#334155] hover:bg-[#F8FAFC] hover:text-[#0F172A]'
                    }`}
                  >
                    <span>{opt.label}</span>
                    {isSelected && <Check className="h-3.5 w-3.5 text-[#1D4ED8]" />}
                  </button>
                );
              })}

              <div className="my-1 border-t border-[#E2E8F0]" />

              <button
                type="button"
                role="menuitem"
                onClick={() => setCustomOpen((prev) => !prev)}
                className={`flex w-full cursor-pointer items-center justify-between px-3.5 py-2 text-left text-[13px] transition duration-150 ease-out ${
                  dateRange === 'custom' || customOpen
                    ? 'bg-[#EFF6FF] font-semibold text-[#1D4ED8]'
                    : 'font-medium text-[#334155] hover:bg-[#F8FAFC] hover:text-[#0F172A]'
                }`}
              >
                <span className="inline-flex items-center gap-2">
                  <Calendar className="h-3.5 w-3.5" />
                  <span>Custom</span>
                </span>
                <ChevronRight className="h-3.5 w-3.5 text-[#64748B]" />
              </button>
            </div>

            {customOpen && (
              <CustomDateCalendar
                draftStart={draftStart}
                draftEnd={draftEnd}
                onStartChange={setDraftStart}
                onEndChange={setDraftEnd}
                onCancel={() => setCustomOpen(false)}
                onApply={handleApplyRange}
              />
            )}
          </div>
        )}
      </div>
    </div>
  );
}
