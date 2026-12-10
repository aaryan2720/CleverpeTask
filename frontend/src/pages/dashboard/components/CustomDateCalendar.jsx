import { useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];
const DAYS = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];

const formatShortDate = (date) =>
  date.toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' });

export default function CustomDateCalendar({ initialStart, initialEnd, onBackToPresets, onCancel, onApply }) {
  const [startDate, setStartDate] = useState(initialStart || new Date(2026, 11, 1));
  const [endDate, setEndDate] = useState(initialEnd || new Date(2026, 11, 10));
  const [viewYear, setViewYear] = useState(startDate.getFullYear());
  const [viewMonth, setViewMonth] = useState(startDate.getMonth());
  const [selectingField, setSelectingField] = useState('start');

  const firstDayOffset = new Date(viewYear, viewMonth, 1).getDay();
  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();

  const prevMonth = () => {
    if (viewMonth === 0) { setViewMonth(11); setViewYear((y) => y - 1); }
    else setViewMonth((m) => m - 1);
  };

  const nextMonth = () => {
    if (viewMonth === 11) { setViewMonth(0); setViewYear((y) => y + 1); }
    else setViewMonth((m) => m + 1);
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
    a && b && a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();

  return (
    <div className="w-[310px] rounded-2xl border border-slate-200 bg-white p-4 shadow-xl">
      {/* Top Header */}
      <div className="flex items-center justify-between mb-3">
        <span className="text-sm font-bold text-slate-900">Custom Date Range</span>
        <button
          type="button"
          onClick={onBackToPresets}
          className="text-xs font-semibold text-[#2563EB] hover:underline cursor-pointer"
        >
          Presets
        </button>
      </div>

      {/* Start & End Date Boxes */}
      <div className="grid grid-cols-2 gap-2 mb-4">
        <button
          type="button"
          onClick={() => setSelectingField('start')}
          className={`text-left rounded-lg border px-2.5 py-2 transition cursor-pointer ${
            selectingField === 'start' ? 'border-[#2563EB] ring-1 ring-[#2563EB]/30' : 'border-slate-200'
          }`}
        >
          <p className="text-[9px] font-bold uppercase tracking-wider text-slate-400">START DATE</p>
          <p className="text-xs font-semibold text-slate-900 mt-0.5">
            {startDate ? formatShortDate(startDate) : 'Select date'}
          </p>
        </button>

        <button
          type="button"
          onClick={() => setSelectingField('end')}
          className={`text-left rounded-lg border px-2.5 py-2 transition cursor-pointer ${
            selectingField === 'end' ? 'border-[#2563EB] ring-1 ring-[#2563EB]/30' : 'border-slate-200'
          }`}
        >
          <p className="text-[9px] font-bold uppercase tracking-wider text-slate-400">END DATE</p>
          <p className="text-xs font-semibold text-slate-900 mt-0.5">
            {endDate ? formatShortDate(endDate) : 'Select date'}
          </p>
        </button>
      </div>

      {/* Month Switcher */}
      <div className="flex items-center justify-between mb-3 px-1">
        <button type="button" onClick={prevMonth} className="p-1 text-slate-500 hover:text-slate-900 cursor-pointer">
          <ChevronLeft className="w-4 h-4" />
        </button>
        <span className="text-xs font-bold text-slate-900">
          {MONTHS[viewMonth]} {viewYear}
        </span>
        <button type="button" onClick={nextMonth} className="p-1 text-slate-500 hover:text-slate-900 cursor-pointer">
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>

      {/* Weekday Headers */}
      <div className="grid grid-cols-7 text-center text-[11px] font-medium text-slate-400 mb-1">
        {DAYS.map((d) => <span key={d}>{d}</span>)}
      </div>

      {/* Days Grid */}
      <div className="grid grid-cols-7 gap-y-1 text-center text-xs">
        {Array.from({ length: firstDayOffset }).map((_, i) => <span key={`empty-${i}`} />)}
        {Array.from({ length: daysInMonth }, (_, i) => i + 1).map((day) => {
          const cellDate = new Date(viewYear, viewMonth, day);
          const isStart = isSameDay(cellDate, startDate);
          const isEnd = isSameDay(cellDate, endDate);
          const inRange = startDate && endDate && cellDate > startDate && cellDate < endDate;

          return (
            <button
              key={day}
              type="button"
              onClick={() => handleDayClick(day)}
              className={`h-8 w-full flex items-center justify-center font-medium transition cursor-pointer ${
                isStart || isEnd
                  ? 'bg-[#2563EB] text-white font-semibold rounded-lg'
                  : inRange
                  ? 'bg-blue-50 text-[#2563EB]'
                  : 'text-slate-700 hover:bg-slate-100 rounded-lg'
              }`}
            >
              {day}
            </button>
          );
        })}
      </div>

      {/* Bottom Action Buttons */}
      <div className="mt-4 pt-3 border-t border-slate-100 flex justify-end gap-2">
        <button
          type="button"
          onClick={onCancel}
          className="px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold text-slate-600 hover:bg-slate-50 cursor-pointer"
        >
          Cancel
        </button>
        <button
          type="button"
          onClick={() => startDate && onApply(startDate, endDate || startDate)}
          className="px-3.5 py-1.5 rounded-lg bg-[#2563EB] text-white text-xs font-semibold hover:bg-[#1D4ED8] cursor-pointer"
        >
          Apply Range
        </button>
      </div>
    </div>
  );
}
