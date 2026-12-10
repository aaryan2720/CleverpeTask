import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { Plus } from 'lucide-react';
import ErrorState from '../../components/Error';
import DeleteMerchantModal from './components/DeleteMerchantModal';
import EditMerchantModal from './components/EditMerchantModal';
import MerchantFilters from './components/MerchantFilters';
import MerchantStats from './components/MerchantStats';
import MerchantTable from './components/MerchantTable';
import { deleteMerchant, getAllMerchants, updateMerchant } from './service/merchantService';
import { DEFAULT_MERCHANT_FILTERS, filterAndSortMerchants, getPagedMerchants } from './utils/merchantFilterUtils';

const PAGE_SIZE = 8;

export default function GetAllMerchants() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const [draftFilters, setDraftFilters] = useState(DEFAULT_MERCHANT_FILTERS);
  const [appliedFilters, setAppliedFilters] = useState(DEFAULT_MERCHANT_FILTERS);
  const [currentPage, setCurrentPage] = useState(1);
  const [editingMerchant, setEditingMerchant] = useState(null);
  const [deletingMerchant, setDeletingMerchant] = useState(null);
  const [deleteError, setDeleteError] = useState(null);

  const { data: merchants = [], isLoading, isError, error, refetch } = useQuery({
    queryKey: ['merchants'],
    queryFn: () => getAllMerchants(),
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, payload }) => updateMerchant(id, payload),
    onSuccess: (updated) => {
      queryClient.invalidateQueries({ queryKey: ['merchants'] });
      toast.success(`${updated?.businessName || 'Merchant'} updated successfully.`);
      setEditingMerchant(null);
    },
    onError: (err) => toast.error(err?.message || 'Failed to update merchant.'),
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

  const filtered = useMemo(() => filterAndSortMerchants(merchants, appliedFilters), [merchants, appliedFilters]);
  const pagedMerchants = useMemo(() => getPagedMerchants(filtered, currentPage, PAGE_SIZE), [filtered, currentPage]);

  const handleClear = () => {
    setDraftFilters(DEFAULT_MERCHANT_FILTERS);
    setAppliedFilters(DEFAULT_MERCHANT_FILTERS);
    setCurrentPage(1);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-[24px] leading-[30px] font-bold tracking-[-0.02em] text-[#0F172A]">Merchant Management</h1>
          <p className="mt-1 text-sm text-[#475569]">Manage and monitor businesses registered on your CleverPe platform.</p>
        </div>
        <button
          type="button" onClick={() => navigate('/merchants/create')}
          className="inline-flex cursor-pointer items-center gap-2 self-start rounded-lg bg-[#1D4ED8] px-4 py-2.5 text-[13px] font-semibold text-white shadow-sm transition hover:bg-[#0037B0] sm:self-auto"
        >
          <Plus className="h-4 w-4" /><span>Add Merchant</span>
        </button>
      </div>

      <MerchantStats merchants={merchants} isLoading={isLoading} />
      <MerchantFilters
        draftFilters={draftFilters}
        onDraftChange={(k, v) => setDraftFilters((prev) => ({ ...prev, [k]: v }))}
        onApply={() => { setAppliedFilters(draftFilters); setCurrentPage(1); }}
        onClear={handleClear}
      />

      {isError ? (
        <ErrorState status={500} title="Unable to load merchants" message={error?.message} onAction={refetch} />
      ) : (
        <MerchantTable
          merchants={pagedMerchants} totalEntries={filtered.length} currentPage={currentPage} pageSize={PAGE_SIZE}
          isLoading={isLoading} onPageChange={setCurrentPage}
          onView={(m) => navigate(`/merchants/${m.merchantId || m._id}`)}
          onEdit={setEditingMerchant}
          onDelete={(m) => { setDeleteError(null); setDeletingMerchant(m); }}
          onClearFilters={handleClear}
        />
      )}

      {editingMerchant && (
        <EditMerchantModal
          key={editingMerchant.merchantId || editingMerchant._id} merchant={editingMerchant}
          isSaving={updateMutation.isPending} onClose={() => setEditingMerchant(null)}
          onSubmit={(payload) => updateMutation.mutate({ id: editingMerchant.merchantId || editingMerchant._id, payload })}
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
