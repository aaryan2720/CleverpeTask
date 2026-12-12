import Button from '../../../components/Button';
import SearchInput from '../../../components/SearchInput';

const SORT_OPTIONS = [
  { value: 'value_desc', label: 'Sort: Highest Order Value' },
  { value: 'value_asc', label: 'Sort: Lowest Order Value' },
  { value: 'orders_desc', label: 'Sort: Most Orders' },
  { value: 'name_asc', label: 'Sort: Name A-Z' },
];

const ORDERS_RANGE_OPTIONS = [
  { value: 'all', label: 'All Associated Orders' },
  { value: '20_plus', label: '20+ Orders' },
  { value: '10_to_19', label: '10–19 Orders' },
  { value: 'under_10', label: 'Under 10 Orders' },
];

export default function LenderFilters({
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
      aria-label="Filter lenders"
      className="space-y-3 rounded-[10px] border border-[#E2E8F0] bg-[#FFFFFF] p-4 shadow-[0_1px_3px_rgba(15,23,42,0.04)]"
    >
      {/* Top Row: Search Lender + Lender ID */}
      <div className="grid grid-cols-1 gap-3 lg:grid-cols-4">
        <div className="lg:col-span-3">
          <label
            htmlFor="lender-search-input"
            className="block text-[12px] font-medium text-[#334155]"
          >
            Search Lender
          </label>
          <SearchInput
            value={draftFilters.search}
            onChange={(val) => onDraftChange('search', val)}
            placeholder="Search by lender name, lender code, or contact..."
            ariaLabel="Search lender"
            className="mt-1.5"
          />
        </div>

        <div>
          <label
            htmlFor="lender-id-filter"
            className="block text-[12px] font-medium text-[#334155]"
          >
            Lender Code
          </label>
          <input
            id="lender-id-filter"
            type="text"
            value={draftFilters.lenderId}
            onChange={(e) => onDraftChange('lenderId', e.target.value)}
            placeholder="e.g. LND-1042"
            className="mt-1.5 w-full rounded-lg border border-[#E2E8F0] bg-[#FFFFFF] px-3 py-2 font-mono text-[13px] text-[#0F172A] placeholder:text-[#94A3B8] focus:border-[#1D4ED8] focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/15"
          />
        </div>
      </div>

      {/* Bottom Row: Dropdowns + Apply & Clear Buttons */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
        <select
          aria-label="Filter by status"
          value={draftFilters.status}
          onChange={(e) => onDraftChange('status', e.target.value)}
          className="w-full rounded-lg border border-[#E2E8F0] bg-[#FFFFFF] px-3 py-2 text-[13px] text-[#0F172A] focus:border-[#1D4ED8] focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/15"
        >
          <option value="all">All Status</option>
          <option value="Active">Active</option>
          <option value="Inactive">Inactive</option>
        </select>

        <select
          aria-label="Filter by associated orders"
          value={draftFilters.ordersRange}
          onChange={(e) => onDraftChange('ordersRange', e.target.value)}
          className="w-full rounded-lg border border-[#E2E8F0] bg-[#FFFFFF] px-3 py-2 text-[13px] text-[#0F172A] focus:border-[#1D4ED8] focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/15"
        >
          {ORDERS_RANGE_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>

        <select
          aria-label="Sort lenders"
          value={draftFilters.sortBy}
          onChange={(e) => onDraftChange('sortBy', e.target.value)}
          className="w-full rounded-lg border border-[#E2E8F0] bg-[#FFFFFF] px-3 py-2 text-[13px] text-[#0F172A] focus:border-[#1D4ED8] focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/15"
        >
          {SORT_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>

        <Button type="submit" variant="primary" className="w-full">
          Apply Filters
        </Button>

        <Button type="button" variant="secondary" onClick={onClear} className="w-full">
          Clear Filters
        </Button>
      </div>
    </form>
  );
}
