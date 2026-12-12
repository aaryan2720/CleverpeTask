import { useMemo, useState } from 'react';
import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { Plus } from 'lucide-react';
import ErrorState from '../../components/Error';
import { useDebounce } from '../../utils/useDebounce';
import DeleteMerchantModal from './components/DeleteMerchantModal';
import EditMerchantModal from './components/EditMerchantModal';
import MerchantDetailsModal from './components/MerchantDetailsModal';
import MerchantFilters from './components/MerchantFilters';
import MerchantStats from './components/MerchantStats';
import MerchantTable from './components/MerchantTable';
import { createMerchant, deleteMerchant, getAllMerchants, updateMerchant } from './service/merchantService';
import { DEFAULT_MERCHANT_FILTERS, filterAndSortMerchants, getPagedMerchants } from './utils/merchantFilterUtils';

const PAGE_SIZE = 8;

export default function GetAllMerchants() {
  const queryClient = useQueryClient();

  const [draftFilters, setDraftFilters] = useState(DEFAULT_MERCHANT_FILTERS);
  const [appliedFilters, setAppliedFilters] = useState(DEFAULT_MERCHANT_FILTERS);
  const [currentPage, setCurrentPage] = useState(1);
  const [formModal, setFormModal] = useState({ open: false, merchant: null });
  const [viewingMerchant, setViewingMerchant] = useState(null);
  const [deletingMerchant, setDeletingMerchant] = useState(null);
  const [deleteError, setDeleteError] = useState(null);

  const debouncedSearch = useDebounce(draftFilters.search, 400);

  const effectiveFilters = useMemo(
    () => ({ ...appliedFilters, search: debouncedSearch }),
    [appliedFilters, debouncedSearch]
  );

  const { data: merchants = [], isLoading, isError, error, refetch } = useQuery({
    queryKey: ['merchants', debouncedSearch],
    queryFn: () => getAllMerchants({ search: debouncedSearch || undefined }),
    placeholderData: keepPreviousData,
  });

  const saveMutation = useMutation({
    mutationFn: ({ id, payload }) => (id ? updateMerchant(id, payload) : createMerchant(payload)),
    onSuccess: (saved, vars) => {
      queryClient.invalidateQueries({ queryKey: ['merchants'] });
      toast.success(`${saved?.businessName || 'Merchant'} ${vars.id ? 'updated' : 'added'} successfully.`);
      setFormModal({ open: false, merchant: null });
    },
    onError: (err) => toast.error(err?.message || 'Failed to save merchant.'),
  });

  const deleteMutation = useMutation({
    mutationFn: deleteMerchant,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['merchants'] });
      toast.success(`${deletingMerchant?.businessName || 'Merchant'} deleted.`);
      setDeletingMerchant(null);
      setDeleteError(null);
    },
    onError: (err) => {
      const msg = err?.message || 'Failed to delete merchant.';
      setDeleteError(msg);
      toast.error(msg);
    },
  });

  const filtered = useMemo(() => filterAndSortMerchants(merchants, effectiveFilters), [merchants, effectiveFilters]);
  const pagedMerchants = useMemo(() => getPagedMerchants(filtered, currentPage, PAGE_SIZE), [filtered, currentPage]);

  const handleClear = () => {
    setDraftFilters(DEFAULT_MERCHANT_FILTERS);
    setAppliedFilters(DEFAULT_MERCHANT_FILTERS);
    setCurrentPage(1);
  };

  return (
    <div className="space-y-5">
      <div className="sticky top-0 z-20 -mx-4 sm:-mx-6 px-4 sm:px-6 py-3.5 bg-[#F8FAFC]/95 backdrop-blur-xs border-b border-[#E2E8F0]/70 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-[24px] leading-[30px] font-bold tracking-[-0.02em] text-[#0F172A]">Merchant Management</h1>
          <p className="mt-1 text-sm text-[#475569]">Manage and monitor businesses registered on your teamB platform.</p>
        </div>
        <button
          type="button" onClick={() => setFormModal({ open: true, merchant: null })}
          className="inline-flex cursor-pointer items-center gap-2 self-start rounded-lg bg-[#1D4ED8] px-4 py-2.5 text-[13px] font-semibold text-white shadow-sm transition hover:bg-[#0037B0] sm:self-auto"
        >
          <Plus className="h-4 w-4" /><span>Add Merchant</span>
        </button>
      </div>

      <MerchantStats merchants={merchants} isLoading={isLoading} />
      <MerchantFilters
        draftFilters={draftFilters}
        onDraftChange={(k, v) => {
          setDraftFilters((prev) => ({ ...prev, [k]: v }));
          if (k === 'search') setCurrentPage(1);
        }}
        onApply={() => { setAppliedFilters(draftFilters); setCurrentPage(1); }}
        onClear={handleClear}
      />

      {isError ? (
        <ErrorState status={500} title="Unable to load merchants" message={error?.message} onAction={refetch} />
      ) : (
        <MerchantTable
          merchants={pagedMerchants} totalEntries={filtered.length} currentPage={currentPage} pageSize={PAGE_SIZE}
          isLoading={isLoading} onPageChange={setCurrentPage}
          onView={setViewingMerchant}
          onEdit={(m) => setFormModal({ open: true, merchant: m })}
          onDelete={(m) => { setDeleteError(null); setDeletingMerchant(m); }}
          onClearFilters={handleClear}
        />
      )}

      {formModal.open && (
        <EditMerchantModal
          key={formModal.merchant?.merchantId || 'new'} merchant={formModal.merchant}
          isSaving={saveMutation.isPending} onClose={() => setFormModal({ open: false, merchant: null })}
          onSubmit={(payload) => saveMutation.mutate({ id: formModal.merchant?.merchantId || formModal.merchant?._id, payload })}
        />
      )}
      {viewingMerchant && (
        <MerchantDetailsModal
          merchant={viewingMerchant}
          onClose={() => setViewingMerchant(null)}
        />
      )}
      {deletingMerchant && (
        <DeleteMerchantModal
          merchant={deletingMerchant} isDeleting={deleteMutation.isPending} deleteError={deleteError}
          onClose={() => { setDeletingMerchant(null); setDeleteError(null); }}
          onConfirm={() => deleteMutation.mutate(deletingMerchant.merchantId || deletingMerchant._id)}
        />
      )}
    </div>
  );
}
