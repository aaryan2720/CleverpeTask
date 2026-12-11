import { useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { formatShortDate } from '../utils/reportUtils';

const WEEKDAYS = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];

function toIso(year, monthIndex, day) {
  return `${year}-${String(monthIndex + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

export default function CustomDateRangePopover({
  initialRange,
  onCancel,
  onApply,
}) {
  const [viewYear, setViewYear] = useState(2026);
  const [viewMonth, setViewMonth] = useState(11); // December (0-indexed)
  const [startDate, setStartDate] = useState(initialRange.start || '2026-12-01');
  const [endDate, setEndDate] = useState(initialRange.end || '2026-12-10');
  const [selectingEnd, setSelectingEnd] = useState(false);

  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
  const firstWeekday = new Date(viewYear, viewMonth, 1).getDay();
  const monthLabel = new Date(viewYear, viewMonth, 1).toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric',
  });

  const handlePrevMonth = () => {
    if (viewMonth === 0) {
      setViewYear((y) => y - 1);
      setViewMonth(11);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const handleNextMonth = () => {
    if (viewMonth === 11) {
      setViewYear((y) => y + 1);
      setViewMonth(0);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  const handleDayClick = (day) => {
    const iso = toIso(viewYear, viewMonth, day);
    if (!selectingEnd) {
      setStartDate(iso);
      if (iso > endDate) setEndDate(iso);
      setSelectingEnd(true);
    } else {
      if (iso < startDate) {
        setEndDate(startDate);
        setStartDate(iso);
      } else {
        setEndDate(iso);
      }
      setSelectingEnd(false);
    }
  };

  const handleLast30Preset = () => {
    setViewYear(2026);
    setViewMonth(11);
    setStartDate('2026-11-11');
    setEndDate('2026-12-10');
    setSelectingEnd(false);
  };

  return (
    <div className="absolute left-0 top-[calc(100%+8px)] z-40 w-[308px] rounded-[12px] border border-[#e2e8f0] bg-white p-[16px] shadow-[0px_10px_25px_rgba(15,23,42,0.12)]">
      {/* Header */}
      <div className="flex items-center justify-between pb-[12px]">
        <span className="text-[13px] font-semibold text-[#0f172a]">Custom Date Range</span>
        <button
          type="button"
          onClick={handleLast30Preset}
          className="text-[12px] font-medium text-[#1d4ed8] hover:underline cursor-pointer"
        >
          Last 30 Days
        </button>
      </div>

      {/* Start & End Readouts */}
      <div className="grid grid-cols-2 gap-[8px] pb-[12px]">
        <button
          type="button"
          onClick={() => setSelectingEnd(false)}
          className={`flex flex-col items-start rounded-[10px] border px-[11px] py-[7px] text-left cursor-pointer ${
            !selectingEnd
              ? 'border-[#1d4ed8] bg-[#eff6ff]/40'
              : 'border-[#e2e8f0] bg-[#f8fafc]'
          }`}
        >
          <span className="text-[11px] font-semibold uppercase leading-[14px] tracking-[0.33px] text-[#475569]">
            START DATE
          </span>
          <span className="text-[13px] font-medium leading-[18px] text-[#0f172a]">
            {formatShortDate(startDate)}
          </span>
        </button>

        <button
          type="button"
          onClick={() => setSelectingEnd(true)}
          className={`flex flex-col items-start rounded-[10px] border px-[11px] py-[7px] text-left cursor-pointer ${
            selectingEnd
              ? 'border-[#1d4ed8] bg-[#eff6ff]/40'
              : 'border-[#e2e8f0] bg-[#f8fafc]'
          }`}
        >
          <span className="text-[11px] font-semibold uppercase leading-[14px] tracking-[0.33px] text-[#475569]">
            END DATE
          </span>
          <span className="text-[13px] font-medium leading-[18px] text-[#0f172a]">
            {formatShortDate(endDate)}
          </span>
        </button>
      </div>

      {/* Month Navigation */}
      <div className="flex items-center justify-between py-[4px]">
        <button
          type="button"
          onClick={handlePrevMonth}
          className="flex size-[28px] items-center justify-center rounded-[10px] text-[#475569] hover:bg-[#f1f5f9] cursor-pointer"
          aria-label="Previous month"
        >
          <ChevronLeft className="size-[16px]" />
        </button>
        <span className="text-[13px] font-medium leading-[18px] text-[#0f172a]">
          {monthLabel}
        </span>
        <button
          type="button"
          onClick={handleNextMonth}
          className="flex size-[28px] items-center justify-center rounded-[10px] text-[#475569] hover:bg-[#f1f5f9] cursor-pointer"
          aria-label="Next month"
        >
          <ChevronRight className="size-[16px]" />
        </button>
      </div>

      {/* Weekday Headers */}
      <div className="grid grid-cols-7 py-[4px] text-center">
        {WEEKDAYS.map((day) => (
          <span
            key={day}
            className="text-[11px] font-semibold uppercase leading-[14px] tracking-[0.33px] text-[#475569]"
          >
            {day}
          </span>
        ))}
      </div>

      {/* Calendar Grid */}
      <div className="grid grid-cols-7 gap-y-[4px]">
        {Array.from({ length: firstWeekday }).map((_, idx) => (
          <div key={`empty-${idx}`} className="h-[32px]" />
        ))}
        {Array.from({ length: daysInMonth }, (_, i) => i + 1).map((day) => {
          const iso = toIso(viewYear, viewMonth, day);
          const isStart = iso === startDate;
          const isEnd = iso === endDate;
          const isInRange = iso > startDate && iso < endDate;

          let cellClass =
            'text-[#0f172a] hover:bg-[#f1f5f9] rounded-[10px] font-normal';
          if (isStart || isEnd) {
            cellClass = 'bg-[#1d4ed8] text-white rounded-[10px] font-semibold';
          } else if (isInRange) {
            cellClass = 'bg-[#eff6ff] text-[#0037b0] font-medium';
          }

          return (
            <button
              key={iso}
              type="button"
              onClick={() => handleDayClick(day)}
              className={`flex h-[32px] items-center justify-center text-[12px] leading-[16px] tracking-[0.12px] transition-colors cursor-pointer ${cellClass}`}
            >
              {day}
            </button>
          );
        })}
      </div>

      {/* Footer Actions */}
      <div className="mt-[12px] flex items-center justify-end gap-[8px] border-t border-[#f1f5f9] pt-[12px]">
        <button
          type="button"
          onClick={onCancel}
          className="rounded-[10px] border border-[#e2e8f0] bg-white px-[12px] py-[6px] text-[12px] font-medium leading-[16px] tracking-[0.12px] text-[#475569] hover:bg-[#f8fafc] cursor-pointer"
        >
          Cancel
        </button>
        <button
          type="button"
          onClick={() => onApply({ start: startDate, end: endDate })}
          className="rounded-[10px] bg-[#0037b0] px-[12px] py-[6px] text-[12px] font-medium leading-[16px] tracking-[0.12px] text-white hover:bg-[#1d4ed8] cursor-pointer"
        >
          Apply Range
        </button>
      </div>
    </div>
  );
}
