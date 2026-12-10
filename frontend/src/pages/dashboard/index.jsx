import { useEffect, useRef, useState } from 'react';
import { Calendar, Check, ChevronDown } from 'lucide-react';

const DATE_RANGE_OPTIONS = ['Today', 'This Week', 'This Month'];

export default function Dashboard() {
  const [selectedRange, setSelectedRange] = useState('This Month');
  const [filterOpen, setFilterOpen] = useState(false);
  const filterRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (filterRef.current && !filterRef.current.contains(event.target)) {
        setFilterOpen(false);
      }
    };

    const handleEscape = (event) => {
      if (event.key === 'Escape') {
        setFilterOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, []);

  return (
    <div className="space-y-6">
      {/* Greeting Header & Interactive Date Filter */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-[24px] leading-[30px] font-bold tracking-[-0.02em] text-[#0F172A]">
            Good morning, Admin!
          </h1>
          <p className="mt-1 text-sm text-[#475569]">
            Here&apos;s what&apos;s happening across your CleverPe platform.
          </p>
        </div>

        {/* Date Filter Dropdown */}
        <div className="relative self-start sm:self-auto" ref={filterRef}>
          <button
            type="button"
            onClick={() => setFilterOpen((prev) => !prev)}
            aria-expanded={filterOpen}
            aria-haspopup="listbox"
            className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-[#E2E8F0] bg-[#FFFFFF] px-3.5 py-2 text-[13px] font-medium text-[#0F172A] shadow-[0_1px_3px_rgba(15,23,42,0.04)] transition duration-150 ease-out hover:border-[#CBD5E1] focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/20"
          >
            <Calendar className="h-4 w-4 text-[#475569]" />
            <span>{selectedRange}</span>
            <ChevronDown
              className={`h-4 w-4 text-[#64748B] transition duration-150 ease-out ${
                filterOpen ? 'rotate-180' : ''
              }`}
            />
          </button>

          {filterOpen && (
            <div
              role="listbox"
              aria-label="Select date range"
              className="absolute right-0 z-20 mt-2 w-44 rounded-[10px] border border-[#E2E8F0] bg-[#FFFFFF] py-1.5 shadow-[0_4px_12px_rgba(15,23,42,0.06)]"
            >
              {DATE_RANGE_OPTIONS.map((option) => {
                const isSelected = option === selectedRange;
                return (
                  <button
                    key={option}
                    type="button"
                    role="option"
                    aria-selected={isSelected}
                    onClick={() => {
                      setSelectedRange(option);
                      setFilterOpen(false);
                    }}
                    className={`flex w-full cursor-pointer items-center justify-between px-3.5 py-2 text-left text-[13px] transition duration-150 ease-out ${
                      isSelected
                        ? 'bg-[#EFF6FF] font-semibold text-[#1D4ED8]'
                        : 'font-medium text-[#334155] hover:bg-[#F8FAFC] hover:text-[#0F172A]'
                    }`}
                  >
                    <span>{option}</span>
                    {isSelected && <Check className="h-3.5 w-3.5 text-[#1D4ED8]" />}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Placeholder 1: 4-Column KPI Summary Row */}
      <section aria-label="KPI summary placeholder">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[
            'Total Orders',
            'Total Order Value',
            'Total Merchants',
            'Total Customers',
          ].map((label) => (
            <div
              key={label}
              className="flex h-28 flex-col justify-between rounded-[10px] border border-dashed border-[#E2E8F0] bg-[#FFFFFF] p-5 shadow-[0_1px_3px_rgba(15,23,42,0.04)]"
            >
              <span className="text-[13px] font-medium text-[#64748B]">
                {label}
              </span>
              <span className="text-xs text-[#94A3B8]">
                KPI card placeholder ({selectedRange})
              </span>
            </div>
          ))}
        </div>
      </section>

      {/* Placeholder 2: Orders Over Time & Top Merchants Charts */}
      <section
        aria-label="Primary charts placeholder"
        className="grid grid-cols-1 gap-6 lg:grid-cols-3"
      >
        <div className="flex h-72 flex-col justify-between rounded-[10px] border border-dashed border-[#E2E8F0] bg-[#FFFFFF] p-6 shadow-[0_1px_3px_rgba(15,23,42,0.04)] lg:col-span-2">
          <div>
            <h2 className="text-[16px] leading-[22px] font-semibold tracking-[-0.01em] text-[#0F172A]">
              Orders Over Time
            </h2>
            <p className="mt-1 text-[13px] text-[#64748B]">
              Trend chart placeholder ({selectedRange})
            </p>
          </div>
          <div className="flex flex-1 items-center justify-center text-xs text-[#94A3B8]">
            Chart module coming in next step
          </div>
        </div>

        <div className="flex h-72 flex-col justify-between rounded-[10px] border border-dashed border-[#E2E8F0] bg-[#FFFFFF] p-6 shadow-[0_1px_3px_rgba(15,23,42,0.04)]">
          <div>
            <h2 className="text-[16px] leading-[22px] font-semibold tracking-[-0.01em] text-[#0F172A]">
              Top Merchants by Sales
            </h2>
            <p className="mt-1 text-[13px] text-[#64748B]">
              Top 5 merchants placeholder ({selectedRange})
            </p>
          </div>
          <div className="flex flex-1 items-center justify-center text-xs text-[#94A3B8]">
            Merchant bars coming in next step
          </div>
        </div>
      </section>

      {/* Placeholder 3: Financing Insights */}
      <section aria-label="Financing insights placeholder" className="space-y-4">
        <h2 className="text-[18px] font-semibold tracking-[-0.015em] text-[#0F172A]">
          Financing Insights
        </h2>
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <div className="flex h-60 flex-col justify-between rounded-[10px] border border-dashed border-[#E2E8F0] bg-[#FFFFFF] p-6 shadow-[0_1px_3px_rgba(15,23,42,0.04)]">
            <span className="text-[15px] font-semibold text-[#0F172A]">
              Financing Product Mix
            </span>
            <div className="flex flex-1 items-center justify-center text-xs text-[#94A3B8]">
              Donut chart placeholder ({selectedRange})
            </div>
          </div>

          <div className="flex h-60 flex-col justify-between rounded-[10px] border border-dashed border-[#E2E8F0] bg-[#FFFFFF] p-6 shadow-[0_1px_3px_rgba(15,23,42,0.04)]">
            <span className="text-[15px] font-semibold text-[#0F172A]">
              Order Status Distribution
            </span>
            <div className="flex flex-1 items-center justify-center text-xs text-[#94A3B8]">
              Status distribution placeholder ({selectedRange})
            </div>
          </div>
        </div>
      </section>

      {/* Placeholder 4: Recent Orders Table & Settlement Overview */}
      <section aria-label="Recent orders and settlements placeholder" className="space-y-6">
        <div className="flex h-56 flex-col justify-between rounded-[10px] border border-dashed border-[#E2E8F0] bg-[#FFFFFF] p-6 shadow-[0_1px_3px_rgba(15,23,42,0.04)]">
          <span className="text-[16px] font-semibold text-[#0F172A]">
            Recent Orders
          </span>
          <div className="flex flex-1 items-center justify-center text-xs text-[#94A3B8]">
            Recent orders table placeholder ({selectedRange})
          </div>
        </div>

        <div className="flex h-28 flex-col justify-between rounded-[10px] border border-dashed border-[#E2E8F0] bg-[#FFFFFF] p-5 shadow-[0_1px_3px_rgba(15,23,42,0.04)]">
          <span className="text-[14px] font-semibold text-[#0F172A]">
            Merchant Settlement Overview
          </span>
          <span className="text-xs text-[#94A3B8]">
            Settlement summary placeholder ({selectedRange})
          </span>
        </div>
      </section>
    </div>
  );
}
