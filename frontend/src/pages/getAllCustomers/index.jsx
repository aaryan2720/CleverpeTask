import { useMemo, useState } from 'react';
import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { Plus } from 'lucide-react';
import ErrorState from '../../components/Error';
import { useDebounce } from '../../utils/useDebounce';
import CustomerDetailsModal from './components/CustomerDetailsModal';
import CustomerFilters from './components/CustomerFilters';
import CustomerStats from './components/CustomerStats';
import CustomerTable from './components/CustomerTable';
import DeleteCustomerModal from './components/DeleteCustomerModal';
import EditCustomerModal from './components/EditCustomerModal';
import { CUSTOMER_CITIES, createCustomer, deleteCustomer, getAllCustomers, updateCustomer } from './service/customerService';
import { DEFAULT_FILTERS, filterAndSortCustomers, getPagedCustomers } from './utils/customerFilterUtils';

const PAGE_SIZE = 10;

export default function GetAllCustomers() {
  const queryClient = useQueryClient();
  const [draftFilters, setDraftFilters] = useState(DEFAULT_FILTERS);
  const [appliedFilters, setAppliedFilters] = useState(DEFAULT_FILTERS);
  const [currentPage, setCurrentPage] = useState(1);
  const [formModal, setFormModal] = useState({ open: false, customer: null });
  const [viewingCustomer, setViewingCustomer] = useState(null);
  const [deletingCustomer, setDeletingCustomer] = useState(null);
  const [deleteError, setDeleteError] = useState(null);

  const debouncedSearch = useDebounce(draftFilters.search, 400);

  const effectiveFilters = useMemo(
    () => ({ ...appliedFilters, search: debouncedSearch }),
    [appliedFilters, debouncedSearch]
  );

  const { data: customers = [], isLoading, isError, error, refetch } = useQuery({
    queryKey: ['customers', debouncedSearch],
    queryFn: () => getAllCustomers({ search: debouncedSearch || undefined }),
    placeholderData: keepPreviousData,
  });

  const saveMutation = useMutation({
    mutationFn: ({ id, payload }) => (id ? updateCustomer(id, payload) : createCustomer(payload)),
    onSuccess: (saved, vars) => {
      queryClient.invalidateQueries({ queryKey: ['customers'] });
      toast.success(`${saved?.fullName || 'Customer'} ${vars.id ? 'updated' : 'added'} successfully.`);
      setFormModal({ open: false, customer: null });
    },
    onError: (err) => toast.error(err?.message || 'Failed to save customer.'),
  });

  const deleteMutation = useMutation({
    mutationFn: deleteCustomer,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['customers'] });
      toast.success(`${deletingCustomer?.fullName || 'Customer'} deleted.`);
      setDeletingCustomer(null);
      setDeleteError(null);
    },
    onError: (err) => {
      const msg = err?.message || 'Failed to delete customer.';
      setDeleteError(msg);
      toast.error(msg);
    },
  });

  const filtered = useMemo(() => filterAndSortCustomers(customers, effectiveFilters), [customers, effectiveFilters]);
  const cities = useMemo(
    () => [...new Set([...CUSTOMER_CITIES, ...customers.map((c) => c.city).filter(Boolean)])].sort(),
    [customers]
  );
  const pagedCustomers = useMemo(() => getPagedCustomers(filtered, currentPage, PAGE_SIZE), [filtered, currentPage]);

  const handleClear = () => {
    setDraftFilters(DEFAULT_FILTERS);
    setAppliedFilters(DEFAULT_FILTERS);
    setCurrentPage(1);
  };

  return (
    <div className="space-y-5">
      <div className="sticky top-0 z-20 -mx-4 sm:-mx-6 px-4 sm:px-6 py-3.5 bg-[#F8FAFC]/95 backdrop-blur-xs border-b border-[#E2E8F0]/70 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-[24px] leading-[30px] font-bold tracking-[-0.02em] text-[#0F172A]">Customer Management</h1>
          <p className="mt-1 text-sm text-[#475569]">Manage and monitor customers registered on your teamB platform.</p>
        </div>
        <button
          type="button" onClick={() => setFormModal({ open: true, customer: null })}
          className="inline-flex cursor-pointer items-center gap-2 self-start rounded-lg bg-[#1D4ED8] px-4 py-2.5 text-[13px] font-semibold text-white shadow-sm transition hover:bg-[#0037B0] sm:self-auto"
        >
          <Plus className="h-4 w-4" /><span>Add Customer</span>
        </button>
      </div>

      <CustomerStats customers={customers} isLoading={isLoading} />
      <CustomerFilters
        draftFilters={draftFilters} cities={cities}
        onDraftChange={(k, v) => {
          setDraftFilters((prev) => ({ ...prev, [k]: v }));
          if (k === 'search') setCurrentPage(1);
        }}
        onApply={() => { setAppliedFilters(draftFilters); setCurrentPage(1); }} onClear={handleClear}
      />

      {isError ? (
        <ErrorState status={500} title="Unable to load customers" message={error?.message} onAction={refetch} />
      ) : (
        <CustomerTable
          customers={pagedCustomers} totalEntries={filtered.length} currentPage={currentPage} pageSize={PAGE_SIZE}
          isLoading={isLoading} onPageChange={setCurrentPage}
          onView={setViewingCustomer}
          onEdit={(c) => setFormModal({ open: true, customer: c })}
          onDelete={(c) => { setDeleteError(null); setDeletingCustomer(c); }} onResetFilters={handleClear}
        />
      )}

      {formModal.open && (
        <EditCustomerModal
          key={formModal.customer?.customerId || 'new'} customer={formModal.customer} isSaving={saveMutation.isPending}
          onClose={() => setFormModal({ open: false, customer: null })}
          onSubmit={(payload) => saveMutation.mutate({ id: formModal.customer?.customerId || formModal.customer?._id, payload })}
        />
      )}
      {viewingCustomer && (
        <CustomerDetailsModal
          customer={viewingCustomer}
          onClose={() => setViewingCustomer(null)}
        />
      )}
      {deletingCustomer && (
        <DeleteCustomerModal
          customer={deletingCustomer} isDeleting={deleteMutation.isPending} deleteError={deleteError}
          onClose={() => { setDeletingCustomer(null); setDeleteError(null); }}
          onConfirm={() => deleteMutation.mutate(deletingCustomer.customerId || deletingCustomer._id)}
        />
      )}
    </div>
  );
}
