import { useMemo, useState } from 'react';
import { Plus } from 'lucide-react';
import Button from '../../components/Button';
import ErrorState from '../../components/Error';
import { useDebounce } from '../../utils/useDebounce';
import DeactivateLenderModal from './components/DeactivateLenderModal';
import LenderDetailsModal from './components/LenderDetailsModal';
import LenderFilters from './components/LenderFilters';
import LenderFormModal from './components/LenderFormModal';
import LenderStats from './components/LenderStats';
import LenderTable from './components/LenderTable';
import { useLenders } from './service/useLenders';
import { DEFAULT_LENDER_FILTERS, filterAndSortLenders, getPagedLenders } from './utils/lenderFilterUtils';

const PAGE_SIZE = 8;

export default function GetAllLenders() {
  const [draftFilters, setDraftFilters] = useState(DEFAULT_LENDER_FILTERS);
  const [appliedFilters, setAppliedFilters] = useState(DEFAULT_LENDER_FILTERS);
  const [currentPage, setCurrentPage] = useState(1);
  const [formModal, setFormModal] = useState({ open: false, lender: null });
  const [viewingLender, setViewingLender] = useState(null);
  const [deactivatingLender, setDeactivatingLender] = useState(null);
  const [deactivateError, setDeactivateError] = useState(null);

  const debouncedSearch = useDebounce(draftFilters.search, 400);
  const debouncedLenderCode = useDebounce(draftFilters.lenderId, 400);

  const effectiveFilters = useMemo(
    () => ({
      ...appliedFilters,
      search: debouncedSearch,
      lenderId: debouncedLenderCode,
    }),
    [appliedFilters, debouncedSearch, debouncedLenderCode]
  );

  const { lendersQuery, saveMutation, deactivateMutation } = useLenders({
    search: debouncedSearch,
    lenderCode: debouncedLenderCode,
    onSaved: () => setFormModal({ open: false, lender: null }),
    onDeactivated: () => { setDeactivatingLender(null); setDeactivateError(null); },
    onDeactivateError: setDeactivateError,
  });

  const { data: lenders = [], isLoading, isError, error, refetch } = lendersQuery;
  const filtered = useMemo(() => filterAndSortLenders(lenders, effectiveFilters), [lenders, effectiveFilters]);
  const pagedLenders = useMemo(() => getPagedLenders(filtered, currentPage, PAGE_SIZE), [filtered, currentPage]);
  const handleClear = () => { setDraftFilters(DEFAULT_LENDER_FILTERS); setAppliedFilters(DEFAULT_LENDER_FILTERS); setCurrentPage(1); };

  return (
    <div className="space-y-5">
            <div className="sticky top-0 z-20 -mx-4 sm:-mx-6 -mt-6 px-4 sm:px-6 pt-5 pb-3.5 bg-[#F8FAFC] border-b border-[#E2E8F0] flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">

        <div>
          <h1 className="text-[24px] leading-[30px] font-bold tracking-[-0.02em] text-[#0F172A]">Lenders Management</h1>
          <p className="mt-1 text-sm text-[#475569]">Manage lending partners and monitor their associated orders.</p>
        </div>
        <Button leftIcon={<Plus className="h-4 w-4" />} onClick={() => setFormModal({ open: true, lender: null })}>Add Lender</Button>
      </div>

      <LenderStats lenders={lenders} isLoading={isLoading} />
      <LenderFilters
        draftFilters={draftFilters} onApply={() => { setAppliedFilters(draftFilters); setCurrentPage(1); }}
        onDraftChange={(k, v) => {
          setDraftFilters((prev) => ({ ...prev, [k]: v }));
          if (k === 'search' || k === 'lenderId') setCurrentPage(1);
        }}
        onClear={handleClear}
      />

      {isError ? (
        <ErrorState status={500} title="Unable to load lenders" message={error?.message} onAction={refetch} />
      ) : (
        <LenderTable
          lenders={pagedLenders} totalEntries={filtered.length} currentPage={currentPage} pageSize={PAGE_SIZE}
          isLoading={isLoading} onPageChange={setCurrentPage} onView={setViewingLender}
          onEdit={(l) => setFormModal({ open: true, lender: l })}
          onDeactivate={(l) => { setDeactivateError(null); setDeactivatingLender(l); }} onClearFilters={handleClear}
        />
      )}

      {formModal.open && (
        <LenderFormModal
          key={formModal.lender?.lenderId || 'new'} lender={formModal.lender} isSaving={saveMutation.isPending}
          onClose={() => setFormModal({ open: false, lender: null })}
          onSubmit={(payload) => saveMutation.mutate({ id: formModal.lender?.lenderId || formModal.lender?._id, payload })}
        />
      )}
      {viewingLender && <LenderDetailsModal lender={viewingLender} onClose={() => setViewingLender(null)} />}
      {deactivatingLender && (
        <DeactivateLenderModal
          lender={deactivatingLender} isDeactivating={deactivateMutation.isPending} error={deactivateError}
          onClose={() => { setDeactivatingLender(null); setDeactivateError(null); }}
          onConfirm={() => deactivateMutation.mutate(deactivatingLender.lenderId || deactivatingLender._id)}
        />
      )}
    </div>
  );
}
