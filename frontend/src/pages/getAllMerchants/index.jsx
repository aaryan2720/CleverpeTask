import { useContext, useMemo, useState } from 'react';
import {
  QueryClient,
  QueryClientContext,
  QueryClientProvider,
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';
import toast from 'react-hot-toast';
import {
  AlertCircle,
  CalendarPlus,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Eye,
  Pencil,
  Plus,
  RotateCcw,
  Search,
  Store,
  Trash2,
  X,
} from 'lucide-react';
import {
  createMerchant,
  deleteMerchant,
  getAllMerchants,
  INITIAL_MOCK_MERCHANTS,
  MERCHANT_CATEGORIES,
  MERCHANT_CITIES,
  updateMerchant,
} from './service/merchantService';
import DeleteMerchantModal from './components/DeleteMerchantModal';
import MerchantDetailsModal from './components/MerchantDetailsModal';
import MerchantFormModal from './components/MerchantFormModal';

const PAGE_SIZE = 8;

const SORT_OPTIONS = [
  { value: 'newest', label: 'Recently Added' },
  { value: 'oldest', label: 'Oldest First' },
  { value: 'name_asc', label: 'Name A-Z' },
];

const TIME_RANGE_OPTIONS = [
  { value: 'all', label: 'All Time', days: null },
  { value: 'weekly', label: 'Weekly', days: 7 },
  { value: 'monthly', label: 'Monthly', days: 30 },
  { value: 'quarterly', label: 'Quarterly', days: 90 },
  { value: 'yearly', label: 'Yearly', days: 365 },
];

const fallbackQueryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 60 * 1000,
      refetchOnWindowFocus: false,
    },
  },
});

function formatJoinedDate(dateStr) {
  if (!dateStr) return '—';
  const parsed = new Date(dateStr);
  if (Number.isNaN(parsed.getTime())) return dateStr;
  return parsed.toLocaleDateString('en-US', {
    month: 'short',
    day: '2-digit',
    year: 'numeric',
  });
}

function AllMerchantsContent() {
  const queryClient = useQueryClient();

  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState('newest');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedCity, setSelectedCity] = useState('all');
  const [selectedStatus, setSelectedStatus] = useState('all');
  const [selectedTimeRange, setSelectedTimeRange] = useState('all');
  const [currentPage, setCurrentPage] = useState(1);

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingMerchant, setEditingMerchant] = useState(null);
  const [viewingMerchant, setViewingMerchant] = useState(null);
  const [deletingMerchant, setDeletingMerchant] = useState(null);

  const {
    data: merchants = [],
    isLoading,
    isError,
    error,
    refetch,
  } = useQuery({
    queryKey: ['merchants'],
    queryFn: () => getAllMerchants(),
  });

  const createMutation = useMutation({
    mutationFn: createMerchant,
    onSuccess: (created) => {
      queryClient.invalidateQueries({ queryKey: ['merchants'] });
      toast.success(
        `${created?.businessName || 'Merchant'} added successfully.`
      );
      setIsFormOpen(false);
      setEditingMerchant(null);
      setCurrentPage(1);
    },
    onError: (err) => {
      toast.error(err?.message || 'Failed to add merchant.');
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, payload }) => updateMerchant(id, payload),
    onSuccess: (updated) => {
      queryClient.invalidateQueries({ queryKey: ['merchants'] });
      toast.success(
        `${updated?.businessName || 'Merchant'} updated successfully.`
      );
      setIsFormOpen(false);
      setEditingMerchant(null);
    },
    onError: (err) => {
      toast.error(err?.message || 'Failed to update merchant.');
    },
  });

  const deleteMutation = useMutation({
    mutationFn: deleteMerchant,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['merchants'] });
      toast.success(
        `${deletingMerchant?.businessName || 'Merchant'} removed successfully.`
      );
      setDeletingMerchant(null);
    },
    onError: (err) => {
      toast.error(err?.message || 'Failed to delete merchant.');
    },
  });

  const kpiStats = useMemo(() => {
    const initialTotal = INITIAL_MOCK_MERCHANTS.length;
    const initialActive = INITIAL_MOCK_MERCHANTS.filter(
      (m) => m.status === 'Active'
    ).length;

    const currentTotal = merchants.length;
    const currentActive = merchants.filter((m) => m.status === 'Active').length;

    const totalDisplay = Math.max(0, 328 + (currentTotal - initialTotal));
    const activeDisplay = Math.max(0, 312 + (currentActive - initialActive));
    const activePct =
      totalDisplay > 0
        ? ((activeDisplay / totalDisplay) * 100).toFixed(1)
        : '0.0';
    const newThisMonth = Math.max(0, 14 + (currentTotal - initialTotal));

    return {
      totalDisplay,
      activeDisplay,
      activePct,
      newThisMonth,
    };
  }, [merchants]);

  const hasActiveFilters =
    searchTerm.trim() !== '' ||
    sortBy !== 'newest' ||
    selectedCategory !== 'all' ||
    selectedCity !== 'all' ||
    selectedStatus !== 'all' ||
    selectedTimeRange !== 'all';

  const filteredMerchants = useMemo(() => {
    const query = searchTerm.trim().toLowerCase();
    const timeOption = TIME_RANGE_OPTIONS.find(
      (opt) => opt.value === selectedTimeRange
    );
    const referenceMs = Math.max(
      new Date('2026-12-10T23:59:59').getTime(),
      ...merchants.map((m) => Date.parse(m.registrationDate) || 0)
    );

    const filtered = merchants.filter((merchant) => {
      if (query) {
        const matchesSearch =
          merchant.businessName?.toLowerCase().includes(query) ||
          merchant.merchantId?.toLowerCase().includes(query) ||
          merchant.city?.toLowerCase().includes(query) ||
          merchant.ownerName?.toLowerCase().includes(query) ||
          merchant.businessCategory?.toLowerCase().includes(query);
        if (!matchesSearch) return false;
      }

      if (
        selectedCategory !== 'all' &&
        merchant.businessCategory !== selectedCategory
      ) {
        return false;
      }

      if (selectedCity !== 'all' && merchant.city !== selectedCity) {
        return false;
      }

      if (selectedStatus !== 'all' && merchant.status !== selectedStatus) {
        return false;
      }

      if (timeOption?.days) {
        const regMs = Date.parse(merchant.registrationDate);
        if (Number.isNaN(regMs)) return false;
        const diffDays = (referenceMs - regMs) / (1000 * 60 * 60 * 24);
        if (diffDays > timeOption.days || diffDays < -1) return false;
      }

      return true;
    });

    return [...filtered].sort((a, b) => {
      if (sortBy === 'name_asc') {
        return (a.businessName || '').localeCompare(b.businessName || '');
      }
      const dateA = Date.parse(a.registrationDate) || 0;
      const dateB = Date.parse(b.registrationDate) || 0;
      if (sortBy === 'oldest') {
        return dateA - dateB;
      }
      return dateB - dateA;
    });
  }, [
    merchants,
    searchTerm,
    selectedCategory,
    selectedCity,
    selectedStatus,
    selectedTimeRange,
    sortBy,
  ]);

  const totalEntries = filteredMerchants.length;
  const totalPages = Math.max(1, Math.ceil(totalEntries / PAGE_SIZE));
  const safePage = Math.min(currentPage, totalPages);

  const paginatedMerchants = useMemo(() => {
    const startIndex = (safePage - 1) * PAGE_SIZE;
    return filteredMerchants.slice(startIndex, startIndex + PAGE_SIZE);
  }, [filteredMerchants, safePage]);

  const showingFrom = totalEntries === 0 ? 0 : (safePage - 1) * PAGE_SIZE + 1;
  const showingTo = Math.min(safePage * PAGE_SIZE, totalEntries);

  const handleClearFilters = () => {
    setSearchTerm('');
    setSortBy('newest');
    setSelectedCategory('all');
    setSelectedCity('all');
    setSelectedStatus('all');
    setSelectedTimeRange('all');
    setCurrentPage(1);
  };

  const handleOpenAddModal = () => {
    setEditingMerchant(null);
    setIsFormOpen(true);
  };

  const handleOpenEditModal = (merchant) => {
    setViewingMerchant(null);
    setEditingMerchant(merchant);
    setIsFormOpen(true);
  };

  const handleFormSubmit = (payload) => {
    if (editingMerchant) {
      const id = editingMerchant.merchantId || editingMerchant._id;
      updateMutation.mutate({ id, payload });
    } else {
      createMutation.mutate(payload);
    }
  };

  const handleConfirmDelete = () => {
    if (!deletingMerchant) return;
    const id = deletingMerchant.merchantId || deletingMerchant._id;
    deleteMutation.mutate(id);
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-[24px] leading-[30px] font-bold tracking-[-0.02em] text-[#0F172A]">
            Merchant Management
          </h1>
          <p className="mt-1 text-sm text-[#475569]">
            Manage and monitor businesses registered on your CleverPe platform.
          </p>
        </div>

        <button
          type="button"
          onClick={handleOpenAddModal}
          className="inline-flex cursor-pointer items-center gap-2 self-start rounded-lg bg-[#1D4ED8] px-4 py-2.5 text-[13px] font-semibold text-white shadow-sm transition duration-150 ease-out hover:bg-[#0037B0] focus:outline-none focus:ring-3 focus:ring-[#1D4ED8]/25 sm:self-auto"
        >
          <Plus className="h-4 w-4" strokeWidth={2.2} />
          <span>Add Merchant</span>
        </button>
      </div>

      {/* 3 Top KPI Cards */}
      <section aria-label="Merchant metrics" className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {/* Card 1: Total Merchants */}
        <div className="rounded-[10px] border border-[#E2E8F0] bg-[#FFFFFF] p-5 shadow-[0_1px_3px_rgba(15,23,42,0.04)] transition duration-150 ease-out hover:border-[#CBD5E1] hover:shadow-[0_4px_12px_rgba(15,23,42,0.06)]">
          <div className="flex items-center justify-between gap-3">
            <span className="text-[13px] font-medium text-[#475569]">
              Total Merchants
            </span>
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#EFF6FF] text-[#1D4ED8]">
              <Store className="h-4.5 w-4.5" strokeWidth={1.9} />
            </div>
          </div>
          {isLoading ? (
            <div className="mt-3 space-y-2.5 animate-pulse">
              <div className="h-7 w-20 rounded bg-[#F1F5F9]" />
              <div className="h-4 w-32 rounded bg-[#F1F5F9]" />
            </div>
          ) : (
            <>
              <p className="mt-2.5 text-[28px] leading-[34px] font-bold tracking-[-0.02em] text-[#0F172A] tabular-nums">
                {kpiStats.totalDisplay.toLocaleString('en-IN')}
              </p>
              <div className="mt-3 flex items-center gap-2">
                <span className="inline-flex items-center rounded-full bg-[#DCFCE7] px-2 py-0.5 text-[11px] font-semibold text-[#166534] tabular-nums">
                  +6.5%
                </span>
                <span className="text-xs text-[#64748B]">
                  vs previous period
                </span>
              </div>
            </>
          )}
        </div>

        {/* Card 2: Active Merchants */}
        <div className="rounded-[10px] border border-[#E2E8F0] bg-[#FFFFFF] p-5 shadow-[0_1px_3px_rgba(15,23,42,0.04)] transition duration-150 ease-out hover:border-[#CBD5E1] hover:shadow-[0_4px_12px_rgba(15,23,42,0.06)]">
          <div className="flex items-center justify-between gap-3">
            <span className="text-[13px] font-medium text-[#475569]">
              Active Merchants
            </span>
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#DCFCE7] text-[#15803D]">
              <CheckCircle2 className="h-4.5 w-4.5" strokeWidth={1.9} />
            </div>
          </div>
          {isLoading ? (
            <div className="mt-3 space-y-2.5 animate-pulse">
              <div className="h-7 w-20 rounded bg-[#F1F5F9]" />
              <div className="h-4 w-40 rounded bg-[#F1F5F9]" />
            </div>
          ) : (
            <>
              <p className="mt-2.5 text-[28px] leading-[34px] font-bold tracking-[-0.02em] text-[#0F172A] tabular-nums">
                {kpiStats.activeDisplay.toLocaleString('en-IN')}
              </p>
              <p className="mt-3 text-xs text-[#64748B] tabular-nums">
                <span className="font-semibold text-[#166534]">
                  {kpiStats.activePct}%
                </span>{' '}
                of registered merchants
              </p>
            </>
          )}
        </div>

        {/* Card 3: New Merchants This Month */}
        <div className="rounded-[10px] border border-[#E2E8F0] bg-[#FFFFFF] p-5 shadow-[0_1px_3px_rgba(15,23,42,0.04)] transition duration-150 ease-out hover:border-[#CBD5E1] hover:shadow-[0_4px_12px_rgba(15,23,42,0.06)]">
          <div className="flex items-center justify-between gap-3">
            <span className="text-[13px] font-medium text-[#475569]">
              New Merchants This Month
            </span>
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#EFF6FF] text-[#1D4ED8]">
              <CalendarPlus className="h-4.5 w-4.5" strokeWidth={1.9} />
            </div>
          </div>
          {isLoading ? (
            <div className="mt-3 space-y-2.5 animate-pulse">
              <div className="h-7 w-16 rounded bg-[#F1F5F9]" />
              <div className="h-4 w-32 rounded bg-[#F1F5F9]" />
            </div>
          ) : (
            <>
              <p className="mt-2.5 text-[28px] leading-[34px] font-bold tracking-[-0.02em] text-[#0F172A] tabular-nums">
                {kpiStats.newThisMonth}
              </p>
              <div className="mt-3 flex items-center gap-2">
                <span className="inline-flex items-center rounded-full bg-[#DCFCE7] px-2 py-0.5 text-[11px] font-semibold text-[#166534] tabular-nums">
                  +3
                </span>
                <span className="text-xs text-[#64748B]">vs last month</span>
              </div>
            </>
          )}
        </div>
      </section>

      {/* Search, Sort & 4-Filter Bar */}
      <section
        aria-label="Search and filter merchants"
        className="rounded-[10px] border border-[#E2E8F0] bg-[#FFFFFF] p-4 shadow-[0_1px_3px_rgba(15,23,42,0.04)] space-y-3"
      >
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          {/* Search Input */}
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#64748B]" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                setCurrentPage(1);
              }}
              placeholder="Search merchants by name, merchant ID, city..."
              aria-label="Search merchants"
              className="w-full rounded-lg border border-[#E2E8F0] bg-[#FFFFFF] py-2 pr-9 pl-10 text-[13px] text-[#0F172A] placeholder:text-[#94A3B8] transition duration-150 ease-out focus:border-[#1D4ED8] focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/15"
            />
            {searchTerm && (
              <button
                type="button"
                onClick={() => {
                  setSearchTerm('');
                  setCurrentPage(1);
                }}
                aria-label="Clear search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-1 text-[#64748B] hover:bg-[#F1F5F9] hover:text-[#0F172A]"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          {/* Sort & Clear All Filters */}
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-2">
              <span className="text-xs font-medium text-[#64748B]">Sort:</span>
              <select
                aria-label="Sort merchants"
                value={sortBy}
                onChange={(e) => {
                  setSortBy(e.target.value);
                  setCurrentPage(1);
                }}
                className="rounded-lg border border-[#E2E8F0] bg-[#FFFFFF] px-3 py-2 text-[13px] font-medium text-[#0F172A] transition duration-150 ease-out focus:border-[#1D4ED8] focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/15"
              >
                {SORT_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            <button
              type="button"
              disabled={!hasActiveFilters}
              onClick={handleClearFilters}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2 text-[13px] font-medium text-[#475569] transition duration-150 ease-out hover:border-[#CBD5E1] hover:bg-[#F1F5F9] hover:text-[#0F172A] disabled:cursor-not-allowed disabled:opacity-50"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Clear All Filters</span>
            </button>
          </div>
        </div>

        {/* 4 Filter Dropdowns */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <select
            aria-label="Filter by category"
            value={selectedCategory}
            onChange={(e) => {
              setSelectedCategory(e.target.value);
              setCurrentPage(1);
            }}
            className="w-full rounded-lg border border-[#E2E8F0] bg-[#FFFFFF] px-3 py-2 text-[13px] text-[#0F172A] transition duration-150 ease-out focus:border-[#1D4ED8] focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/15"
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
            value={selectedCity}
            onChange={(e) => {
              setSelectedCity(e.target.value);
              setCurrentPage(1);
            }}
            className="w-full rounded-lg border border-[#E2E8F0] bg-[#FFFFFF] px-3 py-2 text-[13px] text-[#0F172A] transition duration-150 ease-out focus:border-[#1D4ED8] focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/15"
          >
            <option value="all">All Cities</option>
            {MERCHANT_CITIES.map((city) => (
              <option key={city} value={city}>
                {city}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by status"
            value={selectedStatus}
            onChange={(e) => {
              setSelectedStatus(e.target.value);
              setCurrentPage(1);
            }}
            className="w-full rounded-lg border border-[#E2E8F0] bg-[#FFFFFF] px-3 py-2 text-[13px] text-[#0F172A] transition duration-150 ease-out focus:border-[#1D4ED8] focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/15"
          >
            <option value="all">All Status</option>
            <option value="Active">Active</option>
            <option value="Inactive">Inactive</option>
          </select>

          <select
            aria-label="Filter by time range"
            value={selectedTimeRange}
            onChange={(e) => {
              setSelectedTimeRange(e.target.value);
              setCurrentPage(1);
            }}
            className="w-full rounded-lg border border-[#E2E8F0] bg-[#FFFFFF] px-3 py-2 text-[13px] text-[#0F172A] transition duration-150 ease-out focus:border-[#1D4ED8] focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/15"
          >
            {TIME_RANGE_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>
      </section>

      {/* Error State Banner */}
      {isError && (
        <div
          role="alert"
          className="flex flex-col items-start justify-between gap-3 rounded-[10px] border border-[#FECACA] bg-[#FEE2E2]/60 p-4 sm:flex-row sm:items-center"
        >
          <div className="flex items-center gap-3">
            <AlertCircle className="h-5 w-5 shrink-0 text-[#B91C1C]" />
            <div>
              <p className="text-[13px] font-semibold text-[#991B1B]">
                Unable to load merchants
              </p>
              <p className="text-xs text-[#B91C1C]">
                {error?.message || 'An unexpected error occurred.'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => refetch()}
            className="cursor-pointer rounded-lg border border-[#FCA5A5] bg-[#FFFFFF] px-3 py-1.5 text-xs font-semibold text-[#991B1B] transition duration-150 ease-out hover:bg-[#FEF2F2]"
          >
            Retry
          </button>
        </div>
      )}

      {/* Merchants Table & Pagination */}
      <section
        aria-label="Merchants directory"
        className="overflow-hidden rounded-[10px] border border-[#E2E8F0] bg-[#FFFFFF] shadow-[0_1px_3px_rgba(15,23,42,0.04)]"
      >
        <div className="overflow-x-auto">
          <table className="w-full min-w-[880px] border-collapse text-left">
            <thead>
              <tr className="border-b border-[#E2E8F0] bg-[#F8FAFC]">
                <th className="px-6 py-3.5 text-[11px] font-semibold tracking-[0.04em] text-[#64748B] uppercase">
                  Merchant ID
                </th>
                <th className="px-6 py-3.5 text-[11px] font-semibold tracking-[0.04em] text-[#64748B] uppercase">
                  Merchant Name
                </th>
                <th className="px-6 py-3.5 text-[11px] font-semibold tracking-[0.04em] text-[#64748B] uppercase">
                  Category
                </th>
                <th className="px-6 py-3.5 text-[11px] font-semibold tracking-[0.04em] text-[#64748B] uppercase">
                  Contact Person
                </th>
                <th className="px-6 py-3.5 text-[11px] font-semibold tracking-[0.04em] text-[#64748B] uppercase">
                  City
                </th>
                <th className="px-6 py-3.5 text-[11px] font-semibold tracking-[0.04em] text-[#64748B] uppercase">
                  Date Joined
                </th>
                <th className="px-6 py-3.5 text-[11px] font-semibold tracking-[0.04em] text-[#64748B] uppercase">
                  Status
                </th>
                <th className="px-6 py-3.5 text-right text-[11px] font-semibold tracking-[0.04em] text-[#64748B] uppercase">
                  Actions
                </th>
              </tr>
            </thead>

            <tbody className="divide-y divide-[#E2E8F0]">
              {isLoading ? (
                Array.from({ length: 6 }).map((_, idx) => (
                  <tr key={idx} className="animate-pulse">
                    <td className="px-6 py-4">
                      <div className="h-4 w-20 rounded bg-[#F1F5F9]" />
                    </td>
                    <td className="px-6 py-4">
                      <div className="h-4 w-36 rounded bg-[#F1F5F9]" />
                    </td>
                    <td className="px-6 py-4">
                      <div className="h-4 w-28 rounded bg-[#F1F5F9]" />
                    </td>
                    <td className="px-6 py-4">
                      <div className="h-4 w-28 rounded bg-[#F1F5F9]" />
                    </td>
                    <td className="px-6 py-4">
                      <div className="h-4 w-20 rounded bg-[#F1F5F9]" />
                    </td>
                    <td className="px-6 py-4">
                      <div className="h-4 w-24 rounded bg-[#F1F5F9]" />
                    </td>
                    <td className="px-6 py-4">
                      <div className="h-5 w-16 rounded-full bg-[#F1F5F9]" />
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="ml-auto h-4 w-20 rounded bg-[#F1F5F9]" />
                    </td>
                  </tr>
                ))
              ) : paginatedMerchants.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-6 py-14 text-center">
                    <div className="mx-auto flex max-w-sm flex-col items-center">
                      <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#F1F5F9] text-[#64748B]">
                        <Store className="h-5 w-5" />
                      </div>
                      <p className="mt-3 text-sm font-semibold text-[#0F172A]">
                        No merchants found
                      </p>
                      <p className="mt-1 text-xs text-[#64748B]">
                        {hasActiveFilters
                          ? 'No merchants match your current search or filter criteria.'
                          : 'Get started by adding your first merchant to CleverPe.'}
                      </p>
                      {hasActiveFilters ? (
                        <button
                          type="button"
                          onClick={handleClearFilters}
                          className="mt-4 inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[#E2E8F0] bg-[#FFFFFF] px-3.5 py-2 text-xs font-semibold text-[#1D4ED8] transition duration-150 ease-out hover:bg-[#EFF6FF]"
                        >
                          <RotateCcw className="h-3.5 w-3.5" />
                          <span>Reset Filters</span>
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={handleOpenAddModal}
                          className="mt-4 inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-[#1D4ED8] px-3.5 py-2 text-xs font-semibold text-white transition duration-150 ease-out hover:bg-[#0037B0]"
                        >
                          <Plus className="h-3.5 w-3.5" />
                          <span>Add Merchant</span>
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ) : (
                paginatedMerchants.map((merchant) => {
                  const isActive = merchant.status === 'Active';
                  return (
                    <tr
                      key={merchant.merchantId || merchant._id}
                      className="transition duration-150 ease-out hover:bg-[#F8FAFC]"
                    >
                      <td className="px-6 py-3.5 font-mono text-[13px] font-medium text-[#1D4ED8] whitespace-nowrap">
                        {merchant.merchantId}
                      </td>
                      <td className="px-6 py-3.5 whitespace-nowrap">
                        <p className="text-[13px] font-semibold text-[#0F172A]">
                          {merchant.businessName}
                        </p>
                      </td>
                      <td className="px-6 py-3.5 text-[13px] text-[#475569] whitespace-nowrap">
                        {merchant.businessCategory}
                      </td>
                      <td className="px-6 py-3.5 text-[13px] text-[#334155] whitespace-nowrap">
                        {merchant.ownerName}
                      </td>
                      <td className="px-6 py-3.5 text-[13px] text-[#475569] whitespace-nowrap">
                        {merchant.city}
                      </td>
                      <td className="px-6 py-3.5 text-[13px] text-[#64748B] tabular-nums whitespace-nowrap">
                        {formatJoinedDate(merchant.registrationDate)}
                      </td>
                      <td className="px-6 py-3.5 whitespace-nowrap">
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[12px] font-medium ${
                            isActive
                              ? 'bg-[#DCFCE7] text-[#166534]'
                              : 'bg-[#F1F5F9] text-[#475569]'
                          }`}
                        >
                          <span
                            className={`h-1.5 w-1.5 rounded-full ${
                              isActive ? 'bg-[#15803D]' : 'bg-[#64748B]'
                            }`}
                          />
                          <span>{merchant.status}</span>
                        </span>
                      </td>
                      <td className="px-6 py-3.5 text-right whitespace-nowrap">
                        <div className="inline-flex items-center justify-end gap-1">
                          <button
                            type="button"
                            onClick={() => setViewingMerchant(merchant)}
                            title="View Merchant"
                            aria-label={`View ${merchant.businessName}`}
                            className="cursor-pointer rounded-lg p-1.5 text-[#64748B] transition duration-150 ease-out hover:bg-[#EFF6FF] hover:text-[#1D4ED8]"
                          >
                            <Eye className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleOpenEditModal(merchant)}
                            title="Edit Merchant"
                            aria-label={`Edit ${merchant.businessName}`}
                            className="cursor-pointer rounded-lg p-1.5 text-[#64748B] transition duration-150 ease-out hover:bg-[#EFF6FF] hover:text-[#1D4ED8]"
                          >
                            <Pencil className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeletingMerchant(merchant)}
                            title="Delete Merchant"
                            aria-label={`Delete ${merchant.businessName}`}
                            className="cursor-pointer rounded-lg p-1.5 text-[#64748B] transition duration-150 ease-out hover:bg-[#FEE2E2] hover:text-[#B91C1C]"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Footer */}
        <div className="flex flex-col items-center justify-between gap-3 border-t border-[#E2E8F0] px-6 py-3.5 sm:flex-row">
          <p className="text-xs text-[#64748B] tabular-nums">
            Showing <span className="font-semibold text-[#0F172A]">{showingFrom}</span>{' '}
            to <span className="font-semibold text-[#0F172A]">{showingTo}</span>{' '}
            of <span className="font-semibold text-[#0F172A]">{totalEntries}</span>{' '}
            entries
          </p>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              disabled={safePage <= 1 || isLoading}
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-[#E2E8F0] bg-[#FFFFFF] px-2.5 py-1.5 text-xs font-medium text-[#334155] transition duration-150 ease-out hover:bg-[#F8FAFC] disabled:cursor-not-allowed disabled:opacity-50"
            >
              <ChevronLeft className="h-3.5 w-3.5" />
              <span>Previous</span>
            </button>

            {Array.from({ length: totalPages }).map((_, idx) => {
              const pageNumber = idx + 1;
              const isCurrent = pageNumber === safePage;
              return (
                <button
                  key={pageNumber}
                  type="button"
                  onClick={() => setCurrentPage(pageNumber)}
                  aria-current={isCurrent ? 'page' : undefined}
                  className={`h-8 min-w-[32px] cursor-pointer rounded-lg px-2.5 text-xs font-semibold tabular-nums transition duration-150 ease-out ${
                    isCurrent
                      ? 'bg-[#1D4ED8] text-white'
                      : 'border border-[#E2E8F0] bg-[#FFFFFF] text-[#334155] hover:bg-[#F8FAFC]'
                  }`}
                >
                  {pageNumber}
                </button>
              );
            })}

            <button
              type="button"
              disabled={safePage >= totalPages || isLoading}
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-[#E2E8F0] bg-[#FFFFFF] px-2.5 py-1.5 text-xs font-medium text-[#334155] transition duration-150 ease-out hover:bg-[#F8FAFC] disabled:cursor-not-allowed disabled:opacity-50"
            >
              <span>Next</span>
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </section>

      {/* Modals */}
      {isFormOpen && (
        <MerchantFormModal
          key={editingMerchant?.merchantId || 'new'}
          merchant={editingMerchant}
          isSaving={createMutation.isPending || updateMutation.isPending}
          onClose={() => {
            setIsFormOpen(false);
            setEditingMerchant(null);
          }}
          onSubmit={handleFormSubmit}
        />
      )}

      {viewingMerchant && (
        <MerchantDetailsModal
          merchant={viewingMerchant}
          onClose={() => setViewingMerchant(null)}
          onEdit={handleOpenEditModal}
        />
      )}

      {deletingMerchant && (
        <DeleteMerchantModal
          merchant={deletingMerchant}
          isDeleting={deleteMutation.isPending}
          onClose={() => setDeletingMerchant(null)}
          onConfirm={handleConfirmDelete}
        />
      )}
    </div>
  );
}

export default function GetAllMerchants() {
  const existingClient = useContext(QueryClientContext);

  if (existingClient) {
    return <AllMerchantsContent />;
  }

  return (
    <QueryClientProvider client={fallbackQueryClient}>
      <AllMerchantsContent />
    </QueryClientProvider>
  );
}
