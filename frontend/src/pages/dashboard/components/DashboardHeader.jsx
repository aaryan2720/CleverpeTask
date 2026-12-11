import { useState, useRef, useEffect } from 'react';
import { Calendar, ChevronDown, ChevronRight, Check } from 'lucide-react';
import CustomDateCalendar from '../../../components/CustomDateCalendar';

const PRESET_OPTIONS = [
  { id: 'today', label: 'Today' },
  { id: 'week', label: 'This Week' },
  { id: 'month', label: 'This Month' },
];

// Safely convert 'YYYY-MM-DD' string to a local Date object
const parseISODate = (str) => {
  if (!str) return null;
  if (str instanceof Date) return str;
  const [y, m, d] = str.split('-').map(Number);
  return y && m && d ? new Date(y, m - 1, d) : null;
};

// Format Date object back to 'YYYY-MM-DD' string for dashboard/index.jsx
const toISODate = (date) => {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
};

export default function DashboardHeader({
  userName = 'Admin',
  dateRange = 'month',
  customDates,
  onSelectPreset,
  onApplyCustomRange,
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [showCalendar, setShowCalendar] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setMenuOpen(false);
        setShowCalendar(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const currentLabel =
    showCalendar || dateRange === 'custom'
      ? 'Custom'
      : PRESET_OPTIONS.find((p) => p.id === dateRange)?.label || 'This Month';

  const handlePresetClick = (id) => {
    onSelectPreset?.(id);
    setShowCalendar(false);
    setMenuOpen(false);
  };

  const handleApplyCalendar = (startDateObj, endDateObj) => {
    onApplyCustomRange?.({
      startDate: toISODate(startDateObj),
      endDate: toISODate(endDateObj),
    });
    setShowCalendar(false);
    setMenuOpen(false);
  };

  return (
    // <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
    //   <div>
        <div className="sticky top-0 z-20 -mx-4 sm:-mx-6 px-4 sm:px-6 py-3.5 bg-[#F8FAFC]/95 backdrop-blur-xs border-b border-[#E2E8F0]/70 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>

        <h1 className="text-[24px] font-bold tracking-tight text-[#0F172A]">
          Good morning, {userName}!
        </h1>
        <p className="text-sm text-[#64748B] mt-0.5">
          Here&apos;s what&apos;s happening across your CleverPe platform.
        </p>
      </div>

      {/* Date Range Trigger & Popover */}
      <div className="relative self-start sm:self-auto" ref={dropdownRef}>
        <button
          type="button"
          onClick={() => {
            if (menuOpen) {
              setMenuOpen(false);
              setShowCalendar(false);
            } else {
              setMenuOpen(true);
              setShowCalendar(dateRange === 'custom');
            }
          }}
          className={`inline-flex items-center gap-2.5 rounded-xl border px-4 py-2 text-[13px] font-semibold bg-white transition cursor-pointer ${
            menuOpen || dateRange === 'custom' || showCalendar
              ? 'border-[#1D4ED8] text-[#0F172A] ring-2 ring-[#1D4ED8]/10'
              : 'border-[#CBD5E1] text-[#0F172A] hover:bg-[#F8FAFC]'
          }`}
        >
          <Calendar className="w-4 h-4 text-[#1D4ED8]" />
          <span>{currentLabel}</span>
          <ChevronDown
            className={`w-4 h-4 text-[#64748B] transition-transform ${
              menuOpen ? 'rotate-180' : ''
            }`}
          />
        </button>

        {menuOpen && (
          <div className="absolute right-0 mt-2 z-50">
            {showCalendar ? (
              <CustomDateCalendar
                initialStart={parseISODate(customDates?.startDate)}
                initialEnd={parseISODate(customDates?.endDate)}
                onBackToPresets={() => setShowCalendar(false)}
                onCancel={() => {
                  setShowCalendar(false);
                  setMenuOpen(false);
                }}
                onApply={handleApplyCalendar}
              />
            ) : (
              <div className="w-48 rounded-xl border border-[#E2E8F0] bg-white py-1.5 shadow-xl">
                {PRESET_OPTIONS.map((opt) => {
                  const active = dateRange === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => handlePresetClick(opt.id)}
                      className={`w-full flex items-center justify-between px-3.5 py-2 text-xs font-medium transition cursor-pointer ${
                        active
                          ? 'bg-[#EFF6FF] text-[#1D4ED8] font-semibold'
                          : 'text-[#334155] hover:bg-[#F8FAFC]'
                      }`}
                    >
                      <span>{opt.label}</span>
                      {active && <Check className="w-3.5 h-3.5 text-[#1D4ED8]" />}
                    </button>
                  );
                })}

                <div className="my-1 border-t border-[#F1F5F9]" />

                <button
                  type="button"
                  onClick={() => setShowCalendar(true)}
                  className={`w-full flex items-center justify-between px-3.5 py-2 text-xs font-medium transition cursor-pointer ${
                    dateRange === 'custom'
                      ? 'bg-[#EFF6FF] text-[#1D4ED8] font-semibold'
                      : 'text-[#334155] hover:bg-[#F8FAFC]'
                  }`}
                >
                  <span className="inline-flex items-center gap-2">
                    <Calendar className="w-3.5 h-3.5 text-[#64748B]" />
                    Custom
                  </span>
                  <ChevronRight className="w-3.5 h-3.5 text-[#94A3B8]" />
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
