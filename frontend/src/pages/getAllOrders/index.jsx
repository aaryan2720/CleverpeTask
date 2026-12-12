import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { keepPreviousData, useQuery, useQueryClient } from '@tanstack/react-query';
import { Plus } from 'lucide-react';
import toast from 'react-hot-toast';
import DeleteOrderModal from '../../components/DeleteOrderModal';
import { useDebounce } from '../../utils/useDebounce';
import EditOrderModal from './components/EditOrderModal';
import OrderFilters from './components/OrderFilters';
import OrderMetrics from './components/OrderMetrics';
import OrdersPagination from './components/OrdersPagination';
import OrdersTable from './components/OrdersTable';
import { fetchOrders, removeOrder } from './service/ordersService';

const DEFAULT_FILTERS = {
  search: '',
  orderId: '',
  status: 'All Status',
  merchant: 'All Merchants',
  timeRange: 'All Time',
  customStart: '',
  customEnd: '',
};

const EMPTY_METRICS = {
  totalOrders: 0,
  completedOrders: 0,
  pendingOrders: 0,
  totalValue: 0,
  completionRate: '0.0',
  pendingRate: '0.0',
};

export default function GetAllOrdersPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [draftFilters, setDraftFilters] = useState(DEFAULT_FILTERS);
  const [appliedFilters, setAppliedFilters] = useState(DEFAULT_FILTERS);
  const [page, setPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(8);
  const [editTarget, setEditTarget] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleteError, setDeleteError] = useState(null);

  const debouncedSearch = useDebounce(draftFilters.search, 400);
  const debouncedOrderId = useDebounce(draftFilters.orderId, 400);

  const effectiveFilters = useMemo(
    () => ({
      ...appliedFilters,
      search: debouncedSearch,
      orderId: debouncedOrderId,
    }),
    [appliedFilters, debouncedSearch, debouncedOrderId]
  );

  const ordersQuery = useQuery({
    queryKey: ['orders', effectiveFilters, page, rowsPerPage],
    queryFn: () => fetchOrders({ ...effectiveFilters, page, limit: rowsPerPage }),
    placeholderData: keepPreviousData,
  });

  const orders = ordersQuery.data?.orders || [];
  const totalCount = ordersQuery.data?.totalCount ?? orders.length;
  const merchants = ordersQuery.data?.merchants || [];
  const metrics = ordersQuery.data?.metrics || EMPTY_METRICS;

  const invalidateOrderQueries = () => {
    queryClient.invalidateQueries({ queryKey: ['orders'] });
    queryClient.invalidateQueries({ queryKey: ['dashboard'] });
    queryClient.invalidateQueries({ queryKey: ['reports'] });
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      await removeOrder(deleteTarget.id);
      toast.success(`Order #${deleteTarget.orderId} deleted`);
      setDeleteTarget(null);
      setDeleteError(null);
      invalidateOrderQueries();
    } catch (err) {
      setDeleteError(
        err?.response?.data?.message ||
          err?.message ||
          'Unable to delete this order due to a network error.'
      );
    }
  };

  return (
    <div className="flex flex-col gap-[24px]">
      <header className="sticky top-0 z-20 -mx-4 sm:-mx-6 -mt-6 px-4 sm:px-6 pt-5 pb-3.5 bg-[#F8FAFC] border-b border-[#E2E8F0] flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-[24px] font-bold leading-[32px] tracking-[-0.48px] text-[#0f172a]">
            Order Management
          </h2>
          <p className="text-[14px] font-normal leading-[20px] text-[#475569]">
            View, monitor and manage financing orders across merchants and customers.
          </p>
        </div>
        <button
          type="button"
          onClick={() => navigate('/orders/create')}
          className="inline-flex cursor-pointer items-center gap-2 self-start rounded-lg bg-[#1D4ED8] px-4 py-2.5 text-[13px] font-semibold text-white shadow-sm transition hover:bg-[#0037B0] sm:self-auto"
        >
          <Plus className="h-4 w-4" />
          <span>Create New Order</span>
        </button>
      </header>

      <OrderMetrics metrics={metrics} />

      <OrderFilters
        draftFilters={draftFilters}
        merchants={merchants}
        onChange={(key, val) => {
          setDraftFilters((prev) => ({ ...prev, [key]: val }));
          if (key === 'search' || key === 'orderId') setPage(1);
        }}
        onApply={() => {
          setAppliedFilters(draftFilters);
          setPage(1);
        }}
        onClear={() => {
          setDraftFilters(DEFAULT_FILTERS);
          setAppliedFilters(DEFAULT_FILTERS);
          setPage(1);
        }}
      />

      <OrdersTable
        orders={orders}
        totalCount={totalCount}
        currentPage={page}
        pageSize={rowsPerPage}
        onEditClick={setEditTarget}
        onDeleteClick={(order) => {
          setDeleteError(null);
          setDeleteTarget(order);
        }}
        footer={
          <OrdersPagination
            page={page}
            rowsPerPage={rowsPerPage}
            totalItems={totalCount}
            onPageChange={setPage}
            onRowsChange={(newRows) => {
              setRowsPerPage(newRows);
              setPage(1);
            }}
          />
        }
      />

      {editTarget && (
        <EditOrderModal
          order={editTarget}
          onClose={() => setEditTarget(null)}
          onSaved={invalidateOrderQueries}
        />
      )}

      <DeleteOrderModal
        open={Boolean(deleteTarget)}
        order={deleteTarget}
        error={deleteError}
        onCancel={() => {
          setDeleteTarget(null);
          setDeleteError(null);
        }}
        onConfirm={handleConfirmDelete}
        onRetry={handleConfirmDelete}
      />
    </div>
  );
}
