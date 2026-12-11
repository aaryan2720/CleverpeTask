import { Search } from 'lucide-react';
import { CUSTOMER_CITIES } from '../service/customerService';

const SORT_OPTIONS = [
  { value: 'newest', label: 'Date Joined (Newest)' },
  { value: 'oldest', label: 'Date Joined (Oldest)' },
  { value: 'name', label: 'Customer Name' },
  { value: 'totalOrder', label: 'Total Order' },
  { value: 'totalOrderValue', label: 'Order Value' },

];

const DATE_JOINED_OPTIONS = [
  { value: 'all', label: 'All Time' },
  { value: 'week', label: 'This Week' },
  { value: 'month', label: 'Monthly' },
  { value: 'quarter', label: 'Quarterly' },
  { value: 'year', label: 'Yearly' },
];

export default function CustomerFilters({
  draftFilters,
  onDraftChange,
  onApply,
  onClear,
  cities = CUSTOMER_CITIES,
}) {
  const handleSubmit = (e) => {
    e.preventDefault();
    onApply();
  };

  return (
    <form
      onSubmit={handleSubmit}
      aria-label="Filter customers"
      className="space-y-3 rounded-[10px] border border-[#E2E8F0] bg-[#FFFFFF] p-4 shadow-[0_1px_3px_rgba(15,23,42,0.04)]"
    >
      {/* Top Row: Search Customer + Search ID */}
      <div className="grid grid-cols-1 gap-3 lg:grid-cols-4">
        <div className="lg:col-span-3">
          <label
            htmlFor="customer-search"
            className="block text-[12px] font-medium text-[#334155]"
          >
            Search Customer
          </label>
          <div className="relative mt-1.5">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#94A3B8]" />
            <input
              id="customer-search"
              type="text"
              value={draftFilters.search}
              onChange={(e) => onDraftChange('search', e.target.value)}
              placeholder="Search by customer name, phone number, or email..."
              className="w-full rounded-lg border border-[#E2E8F0] bg-[#FFFFFF] py-2 pr-3 pl-9 text-[13px] text-[#0F172A] placeholder:text-[#94A3B8] transition duration-150 ease-out focus:border-[#1D4ED8] focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/15"
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="customer-search-id"
            className="block text-[12px] font-medium text-[#334155]"
          >
            Search ID
          </label>
          <input
            id="customer-search-id"
            type="text"
            value={draftFilters.searchId}
            onChange={(e) => onDraftChange('searchId', e.target.value)}
            placeholder="e.g. CUST-1042"
            className="mt-1.5 w-full rounded-lg border border-[#E2E8F0] bg-[#FFFFFF] px-3 py-2 font-mono text-[13px] text-[#0F172A] placeholder:text-[#94A3B8] transition duration-150 ease-out focus:border-[#1D4ED8] focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/15"
          />
        </div>
      </div>

      {/* Bottom Row: City, Status, Date Joined, Sort By, Apply & Clear */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-6 lg:items-end">
        <div>
          <label
            htmlFor="filter-city"
            className="block text-[12px] font-medium text-[#334155]"
          >
            City
          </label>
          <select
            id="filter-city"
            value={draftFilters.city}
            onChange={(e) => onDraftChange('city', e.target.value)}
            className="mt-1.5 w-full rounded-lg border border-[#E2E8F0] bg-[#FFFFFF] px-3 py-2 text-[13px] text-[#0F172A] focus:border-[#1D4ED8] focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/15"
          >
            <option value="all">All Cities</option>
            {cities.map((city) => (
              <option key={city} value={city}>
                {city}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label
            htmlFor="filter-status"
            className="block text-[12px] font-medium text-[#334155]"
          >
            Status
          </label>
          <select
            id="filter-status"
            value={draftFilters.status}
            onChange={(e) => onDraftChange('status', e.target.value)}
            className="mt-1.5 w-full rounded-lg border border-[#E2E8F0] bg-[#FFFFFF] px-3 py-2 text-[13px] text-[#0F172A] focus:border-[#1D4ED8] focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/15"
          >
            <option value="all">All Status</option>
            <option value="Active">Active</option>
            <option value="Inactive">Inactive</option>
          </select>
        </div>

        <div>
          <label
            htmlFor="filter-date-joined"
            className="block text-[12px] font-medium text-[#334155]"
          >
            Date Joined
          </label>
          <select
            id="filter-date-joined"
            value={draftFilters.dateRange}
            onChange={(e) => onDraftChange('dateRange', e.target.value)}
            className="mt-1.5 w-full rounded-lg border border-[#E2E8F0] bg-[#FFFFFF] px-3 py-2 text-[13px] text-[#0F172A] focus:border-[#1D4ED8] focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/15"
          >
            {DATE_JOINED_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label
            htmlFor="filter-sort-by"
            className="block text-[12px] font-medium text-[#334155]"
          >
            Sort By
          </label>
          <select
            id="filter-sort-by"
            value={draftFilters.sortBy}
            onChange={(e) => onDraftChange('sortBy', e.target.value)}
            className="mt-1.5 w-full rounded-lg border border-[#E2E8F0] bg-[#FFFFFF] px-3 py-2 text-[13px] text-[#0F172A] focus:border-[#1D4ED8] focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/15"
          >
            {SORT_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>

        <button
          type="submit"
          className="cursor-pointer rounded-lg bg-[#1D4ED8] px-4 py-2 text-[13px] font-semibold text-white transition duration-150 ease-out hover:bg-[#0037B0] focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/25"
        >
          Apply Filters
        </button>

        <button
          type="button"
          onClick={onClear}
          className="cursor-pointer rounded-lg border border-[#E2E8F0] bg-[#FFFFFF] px-4 py-2 text-[13px] font-medium text-[#334155] transition duration-150 ease-out hover:bg-[#F8FAFC] hover:text-[#0F172A] focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/15"
        >
          Clear Filters
        </button>
      </div>
    </form>
  );
}
