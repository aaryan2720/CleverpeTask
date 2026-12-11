import { Search } from 'lucide-react';
import { MERCHANT_CATEGORIES, MERCHANT_CITIES } from '../service/merchantService';

const SORT_OPTIONS = [
  { value: 'newest', label: 'Sort: Recently Added' },
  { value: 'oldest', label: 'Sort: Oldest First' },
  { value: 'name_asc', label: 'Sort: Name A-Z' },
];

const TIME_OPTIONS = [
  { value: 'all', label: 'All Time' },
  { value: 'weekly', label: 'Weekly' },
  { value: 'monthly', label: 'Monthly' },
  { value: 'quarterly', label: 'Quarterly' },
  { value: 'yearly', label: 'Yearly' },
];

export default function MerchantFilters({
  draftFilters,
  onDraftChange,
  onApply,
  onClear,
}) {
  const handleSubmit = (e) => {
    e.preventDefault();
    onApply();
  };

  return (
    <form
      onSubmit={handleSubmit}
      aria-label="Filter merchants"
      className="space-y-3 rounded-[10px] border border-[#E2E8F0] bg-[#FFFFFF] p-4 shadow-[0_1px_3px_rgba(15,23,42,0.04)]"
    >
      {/* Top Row: Search + Sort */}
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#94A3B8]" />
          <input
            type="text"
            value={draftFilters.search}
            onChange={(e) => onDraftChange('search', e.target.value)}
            placeholder="Search merchants by name, merchant ID, city..."
            aria-label="Search merchants"
            className="w-full rounded-lg border border-[#E2E8F0] bg-[#FFFFFF] py-2 pr-3 pl-10 text-[13px] text-[#0F172A] placeholder:text-[#94A3B8] focus:border-[#1D4ED8] focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/15"
          />
        </div>

        <select
          aria-label="Sort merchants"
          value={draftFilters.sortBy}
          onChange={(e) => onDraftChange('sortBy', e.target.value)}
          className="rounded-lg border border-[#E2E8F0] bg-[#FFFFFF] px-3.5 py-2 text-[13px] font-medium text-[#0F172A] focus:border-[#1D4ED8] focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/15 lg:w-52"
        >
          {SORT_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
      </div>

      {/* Bottom Row: 3 Dropdowns + Apply Filters + Clear Filters */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
        <select
          aria-label="Filter by category"
          value={draftFilters.category}
          onChange={(e) => onDraftChange('category', e.target.value)}
          className="w-full rounded-lg border border-[#E2E8F0] bg-[#FFFFFF] px-3 py-2 text-[13px] text-[#0F172A] focus:border-[#1D4ED8] focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/15"
        >
          <option value="all">All Categories</option>
          {MERCHANT_CATEGORIES.map((category) => (
            <option key={category} value={category}>
              {category}
            </option>
          ))}
        </select>

        <select
          aria-label="Filter by city"
          value={draftFilters.city}
          onChange={(e) => onDraftChange('city', e.target.value)}
          className="w-full rounded-lg border border-[#E2E8F0] bg-[#FFFFFF] px-3 py-2 text-[13px] text-[#0F172A] focus:border-[#1D4ED8] focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/15"
        >
          <option value="all">All Cities</option>
          {MERCHANT_CITIES.map((city) => (
            <option key={city} value={city}>
              {city}
            </option>
          ))}
        </select>

        <select
          aria-label="Filter by time range"
          value={draftFilters.timeRange}
          onChange={(e) => onDraftChange('timeRange', e.target.value)}
          className="w-full rounded-lg border border-[#E2E8F0] bg-[#FFFFFF] px-3 py-2 text-[13px] text-[#0F172A] focus:border-[#1D4ED8] focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/15"
        >
          {TIME_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>

        <button
          type="submit"
          className="cursor-pointer rounded-lg bg-[#1D4ED8] px-4 py-2 text-[13px] font-semibold text-white transition duration-150 ease-out hover:bg-[#0037B0] focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/25"
        >
          Apply Filters
        </button>

        <button
          type="button"
          onClick={onClear}
          className="cursor-pointer rounded-lg border border-[#E2E8F0] bg-[#FFFFFF] px-4 py-2 text-[13px] font-medium text-[#334155] transition duration-150 ease-out hover:bg-[#F8FAFC] hover:text-[#0F172A]"
        >
          Clear Filters
        </button>
      </div>
    </form>
  );
}
