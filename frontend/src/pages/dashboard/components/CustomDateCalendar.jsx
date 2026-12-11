import { useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];
const DAYS = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];

const formatShortDate = (date) =>
  date.toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' });

export default function CustomDateCalendar({
  initialStart,
  initialEnd,
  onBackToPresets,
  onCancel,
  onApply,
}) {
  const [startDate, setStartDate] = useState(initialStart || new Date(2026, 11, 1));
  const [endDate, setEndDate] = useState(initialEnd || new Date(2026, 11, 10));
  const [viewYear, setViewYear] = useState((initialStart || new Date(2026, 11, 1)).getFullYear());
  const [viewMonth, setViewMonth] = useState((initialStart || new Date(2026, 11, 1)).getMonth());
  const [selectingField, setSelectingField] = useState('start');

  const firstDayOffset = new Date(viewYear, viewMonth, 1).getDay();
  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();

  const prevMonth = () => {
    if (viewMonth === 0) {
      setViewMonth(11);
      setViewYear((y) => y - 1);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const nextMonth = () => {
    if (viewMonth === 11) {
      setViewMonth(0);
      setViewYear((y) => y + 1);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  const handleDayClick = (day) => {
    const clicked = new Date(viewYear, viewMonth, day);
    if (selectingField === 'start') {
      setStartDate(clicked);
      if (endDate && clicked > endDate) setEndDate(null);
      setSelectingField('end');
    } else {
      if (startDate && clicked < startDate) {
        setEndDate(startDate);
        setStartDate(clicked);
      } else {
        setEndDate(clicked);
      }
      setSelectingField('start');
    }
  };

  const isSameDay = (a, b) =>
    a &&
    b &&
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate();

  return (
    <div className="w-[330px] rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-[0_12px_32px_rgba(15,23,42,0.12)]">
      {/* Header Row */}
      <div className="flex items-center justify-between mb-4">
        <span className="text-[15px] font-bold text-[#0F172A]">
          Custom Date Range
        </span>
        <button
          type="button"
          onClick={onBackToPresets}
          className="text-xs font-semibold text-[#1D4ED8] hover:underline cursor-pointer"
        >
          Presets
        </button>
      </div>

      {/* START DATE & END DATE Boxes */}
      <div className="grid grid-cols-2 gap-2.5 mb-5">
        <button
          type="button"
          onClick={() => setSelectingField('start')}
          className={`text-left rounded-xl border px-3 py-2 transition cursor-pointer ${
            selectingField === 'start'
              ? 'border-[#1D4ED8] ring-1 ring-[#1D4ED8]/20 bg-white'
              : 'border-[#E2E8F0] bg-white hover:border-[#CBD5E1]'
          }`}
        >
          <p className="text-[10px] font-semibold uppercase tracking-wider text-[#64748B]">
            START DATE
          </p>
          <p className="text-[13px] font-bold text-[#0F172A] mt-0.5">
            {startDate ? formatShortDate(startDate) : 'Select date'}
          </p>
        </button>

        <button
          type="button"
          onClick={() => setSelectingField('end')}
          className={`text-left rounded-xl border px-3 py-2 transition cursor-pointer ${
            selectingField === 'end'
              ? 'border-[#1D4ED8] ring-1 ring-[#1D4ED8]/20 bg-white'
              : 'border-[#E2E8F0] bg-white hover:border-[#CBD5E1]'
          }`}
        >
          <p className="text-[10px] font-semibold uppercase tracking-wider text-[#64748B]">
            END DATE
          </p>
          <p className="text-[13px] font-bold text-[#0F172A] mt-0.5">
            {endDate ? formatShortDate(endDate) : 'Select date'}
          </p>
        </button>
      </div>

      {/* Month & Year Navigation */}
      <div className="flex items-center justify-between mb-4 px-2">
        <button
          type="button"
          onClick={prevMonth}
          className="p-1 text-[#475569] hover:text-[#0F172A] cursor-pointer"
        >
          <ChevronLeft className="w-4 h-4" />
        </button>
        <span className="text-[13px] font-bold text-[#0F172A]">
          {MONTHS[viewMonth]} {viewYear}
        </span>
        <button
          type="button"
          onClick={nextMonth}
          className="p-1 text-[#475569] hover:text-[#0F172A] cursor-pointer"
        >
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>

      {/* Days of Week */}
      <div className="grid grid-cols-7 text-center text-[11px] font-semibold text-[#64748B] mb-2">
        {DAYS.map((d) => (
          <span key={d}>{d}</span>
        ))}
      </div>

      {/* Calendar Dates Grid */}
      <div className="grid grid-cols-7 gap-y-1.5 text-center text-xs">
        {Array.from({ length: firstDayOffset }).map((_, i) => (
          <span key={`empty-${i}`} />
        ))}
        {Array.from({ length: daysInMonth }, (_, i) => i + 1).map((day) => {
          const cellDate = new Date(viewYear, viewMonth, day);
          const isStart = isSameDay(cellDate, startDate);
          const isEnd = isSameDay(cellDate, endDate);
          const inRange =
            startDate && endDate && cellDate > startDate && cellDate < endDate;

          return (
            <div
              key={day}
              className={`relative flex items-center justify-center ${
                inRange
                  ? 'bg-[#EFF6FF]'
                  : isStart && endDate && !isEnd
                  ? 'bg-gradient-to-r from-transparent via-[#EFF6FF] to-[#EFF6FF] rounded-l-lg'
                  : isEnd && startDate && !isStart
                  ? 'bg-gradient-to-l from-transparent via-[#EFF6FF] to-[#EFF6FF] rounded-r-lg'
                  : ''
              }`}
            >
              <button
                type="button"
                onClick={() => handleDayClick(day)}
                className={`h-8 w-9 flex items-center justify-center font-semibold transition cursor-pointer ${
                  isStart || isEnd
                    ? 'bg-[#1D4ED8] text-white rounded-lg shadow-xs'
                    : inRange
                    ? 'text-[#1D4ED8] hover:bg-[#DBEAFE] rounded-lg'
                    : 'text-[#0F172A] hover:bg-[#F1F5F9] rounded-lg'
                }`}
              >
                {day}
              </button>
            </div>
          );
        })}
      </div>

      {/* Footer Buttons */}
      <div className="mt-5 pt-3.5 border-t border-[#F1F5F9] flex justify-end gap-2.5">
        <button
          type="button"
          onClick={onCancel}
          className="px-4 py-2 rounded-lg border border-[#CBD5E1] bg-white text-xs font-semibold text-[#334155] hover:bg-[#F8FAFC] cursor-pointer"
        >
          Cancel
        </button>
        <button
          type="button"
          onClick={() => startDate && onApply(startDate, endDate || startDate)}
          className="px-4 py-2 rounded-lg bg-[#1D4ED8] text-white text-xs font-semibold hover:bg-[#1E40AF] cursor-pointer"
        >
          Apply Range
        </button>
      </div>
    </div>
  );
}
