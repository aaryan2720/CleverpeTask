import { useEffect, useRef, useState } from 'react';
import { Calendar, Check, ChevronDown, ChevronRight, FileSpreadsheet } from 'lucide-react';
import CustomDateCalendar from '../../../components/CustomDateCalendar';
import { formatShortDate } from '../utils/reportUtils';

const PERIOD_OPTIONS = ['Today', 'This Week', 'This Month'];

const parseISO = (s) => {
  if (!s) return null;
  const [y, m, d] = s.split('-').map(Number);
  return y && m && d ? new Date(y, m - 1, d) : null;
};

const toISO = (dt) =>
  `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}-${String(dt.getDate()).padStart(2, '0')}`;

export default function ReportPeriodBar({
  period,
  customRange,
  onSelectPeriod,
  onApplyCustomRange,
  onDownloadCsv,
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [calendarOpen, setCalendarOpen] = useState(false);
  const containerRef = useRef(null);

  useEffect(() => {
    const handleOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setMenuOpen(false);
        setCalendarOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  
        const periodDisplay =
    calendarOpen || period === 'Custom'
      ? 'Custom'
      : period;


  return (
    <section className="rounded-[12px] border border-[#e2e8f0] bg-white p-[17px] shadow-[0px_1px_1px_#0000000d]">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div ref={containerRef} className="relative flex flex-wrap items-center gap-[8px]">
          <span className="text-[12px] font-medium leading-[16px] tracking-[0.2px] text-[#0f172a]">
            Report Period:
          </span>

          <button
            type="button"
            onClick={() => {
              setMenuOpen((o) => !o);
              setCalendarOpen(false);
            }}
            className="flex min-w-[184px] items-center justify-between gap-[16px] rounded-[8px] border border-[#e2e8f0] bg-white px-[13px] py-[9px] text-[13px] text-[#0f172a] hover:border-[#cbd5e1] cursor-pointer"
          >
            <span className="flex items-center gap-[6px]">
              <Calendar className="size-[14px] text-[#475569]" />
              <span>{periodDisplay}</span>
            </span>
            <ChevronDown className="size-[14px] text-[#64748b]" />
          </button>

          {menuOpen && (
            <div className="absolute left-[88px] top-[calc(100%+6px)] z-30 flex w-[196px] flex-col gap-[2px] rounded-[12px] border border-[#e2e8f0] bg-white px-[4px] py-[6px] shadow-lg">
              {PERIOD_OPTIONS.map((opt) => {
                const active = period === opt;
                return (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => {
                      onSelectPeriod(opt);
                      setMenuOpen(false);
                    }}
                    className={`flex w-full items-center justify-between rounded-[8px] px-[12px] py-[8px] text-left text-[14px] leading-[20px] transition-colors cursor-pointer ${
                      active ? 'bg-[#eff6ff] text-[#0037b0]' : 'text-[#0f172a] hover:bg-[#f8fafc]'
                    }`}
                  >
                    <span>{opt}</span>
                    {active && <Check className="size-[16px] text-[#1d4ed8]" />}
                  </button>
                );
              })}

              <div className="my-[2px] h-px w-full bg-[#e2e8f0]" />

              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  setCalendarOpen(true);
                }}
                className={`flex w-full items-center justify-between rounded-[8px] px-[12px] py-[8px] text-left text-[14px] leading-[20px] transition-colors cursor-pointer ${
                  period === 'Custom' ? 'bg-[#eff6ff] text-[#0037b0]' : 'text-[#0f172a] hover:bg-[#f8fafc]'
                }`}
              >
                <span className="flex items-center gap-[8px]">
                  <Calendar className="size-[16px] text-[#1d4ed8]" />
                  <span>Custom</span>
                </span>
                <ChevronRight className="size-[16px] text-[#64748b]" />
              </button>
            </div>
          )}

          {calendarOpen && (
            <div className="absolute left-[88px] top-[calc(100%+6px)] z-30">
              <CustomDateCalendar
                initialStart={parseISO(customRange?.start)}
                initialEnd={parseISO(customRange?.end)}
                onBackToPresets={() => {
                  setCalendarOpen(false);
                  setMenuOpen(true);
                }}
                onCancel={() => setCalendarOpen(false)}
                onApply={(startObj, endObj) => {
                  onApplyCustomRange({ start: toISO(startObj), end: toISO(endObj) });
                  setCalendarOpen(false);
                }}
              />
            </div>
          )}
        </div>

        <button
          type="button"
          onClick={onDownloadCsv}
          className="inline-flex items-center gap-[8px] rounded-[8px] bg-[#1d4ed8] px-[16px] py-[8px] text-[14px] font-medium leading-[20px] text-white transition-colors hover:bg-[#0037b0] cursor-pointer"
        >
          <FileSpreadsheet className="size-[18px]" />
          <span>Download Excel Report</span>
        </button>
      </div>
    </section>
  );
}
