import { useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import DeleteOrderModal from '../../components/DeleteOrderModal';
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

export default function GetAllOrdersPage() {
  const [draftFilters, setDraftFilters] = useState(DEFAULT_FILTERS);
  const [appliedFilters, setAppliedFilters] = useState(DEFAULT_FILTERS);
  const [page, setPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(8);
  const [editTarget, setEditTarget] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleteError, setDeleteError] = useState(null);
  const [refreshTick, setRefreshTick] = useState(0);

  const { orders, merchants, metrics } = fetchOrders(appliedFilters);
  void refreshTick;

  const paginatedOrders = useMemo(() => {
    const start = (page - 1) * rowsPerPage;
    return orders.slice(start, start + rowsPerPage);
  }, [orders, page, rowsPerPage]);

  const handleConfirmDelete = () => {
    if (!deleteTarget) return;
    try {
      removeOrder(deleteTarget.id);
      toast.success(`Order #${deleteTarget.orderId} deleted`);
      setDeleteTarget(null);
      setDeleteError(null);
      setRefreshTick((t) => t + 1);
    } catch (err) {
      setDeleteError(err?.message || 'Unable to delete this order due to a network error.');
    }
  };

  return (
    <div className="flex flex-col gap-[24px]">
      <header className="sticky top-0 z-20 -mx-4 sm:-mx-6 -mt-6 px-4 sm:px-6 pt-5 pb-3.5 bg-[#F8FAFC] border-b border-[#E2E8F0] flex flex-col gap-[4px]">
        <h2 className="text-[24px] font-bold leading-[32px] tracking-[-0.48px] text-[#0f172a]">
          Order Management
        </h2>
        <p className="text-[14px] font-normal leading-[20px] text-[#475569]">
          View, monitor and manage financing orders across merchants and customers.
        </p>
      </header>

      <OrderMetrics metrics={metrics} />

      <OrderFilters
        draftFilters={draftFilters}
        merchants={merchants}
        onChange={(key, val) => setDraftFilters((prev) => ({ ...prev, [key]: val }))}
        onApply={() => { setAppliedFilters(draftFilters); setPage(1); }}
        onClear={() => { setDraftFilters(DEFAULT_FILTERS); setAppliedFilters(DEFAULT_FILTERS); setPage(1); }}
      />

      <OrdersTable
        orders={paginatedOrders}
        totalCount={orders.length}
        onEditClick={setEditTarget}
        onDeleteClick={(order) => { setDeleteError(null); setDeleteTarget(order); }}
        footer={
          <OrdersPagination
            page={page}
            rowsPerPage={rowsPerPage}
            totalItems={orders.length}
            onPageChange={setPage}
            onRowsChange={(newRows) => { setRowsPerPage(newRows); setPage(1); }}
          />
        }
      />

      {editTarget && (
        <EditOrderModal
          order={editTarget}
          onClose={() => setEditTarget(null)}
          onSaved={() => setRefreshTick((t) => t + 1)}
        />
      )}

      <DeleteOrderModal
        open={Boolean(deleteTarget)}
        order={deleteTarget}
        error={deleteError}
        onCancel={() => { setDeleteTarget(null); setDeleteError(null); }}
        onConfirm={handleConfirmDelete}
        onRetry={handleConfirmDelete}
      />
    </div>
  );
}
