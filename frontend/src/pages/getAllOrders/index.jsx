import { useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import DeleteOrderModal from '../../components/DeleteOrderModal';
import OrderMetrics from './components/OrderMetrics';
import OrderFilters from './components/OrderFilters';
import OrdersTable from './components/OrdersTable';
import OrdersPagination from './components/OrdersPagination';
import { fetchOrders, removeOrder } from './service/ordersService';

const DEFAULT_FILTERS = {
  search: '',
  orderId: '',
  status: 'All Statuses',
  merchant: 'All Merchants',
  timeRange: 'All Time',
};

export default function GetAllOrdersPage() {
  const [draftFilters, setDraftFilters] = useState(DEFAULT_FILTERS);
  const [appliedFilters, setAppliedFilters] = useState(DEFAULT_FILTERS);
  const [page, setPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(8);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [refreshTick, setRefreshTick] = useState(0);

  const { orders, merchants, metrics } = fetchOrders(appliedFilters);
  void refreshTick;

  const paginatedOrders = useMemo(() => {
    const start = (page - 1) * rowsPerPage;
    return orders.slice(start, start + rowsPerPage);
  }, [orders, page, rowsPerPage]);

  const handleDraftChange = (key, value) => {
    setDraftFilters((prev) => ({ ...prev, [key]: value }));
  };

  const handleApplyFilters = () => {
    setAppliedFilters(draftFilters);
    setPage(1);
  };

  const handleClearFilters = () => {
    setDraftFilters(DEFAULT_FILTERS);
    setAppliedFilters(DEFAULT_FILTERS);
    setPage(1);
  };

  const handleRowsChange = (newRows) => {
    setRowsPerPage(newRows);
    setPage(1);
  };

  const handleConfirmDelete = () => {
    if (!deleteTarget) return;
    removeOrder(deleteTarget.id);
    toast.success(`Order #${deleteTarget.orderId} deleted`);
    setDeleteTarget(null);
    setRefreshTick((t) => t + 1);
  };

  return (
    <div className="flex flex-col gap-[24px]">
      {/* Page Header */}
      <header className="sticky top-0 z-20 -mx-4 sm:-mx-6 px-4 sm:px-6 py-3.5 bg-[#F8FAFC]/95 backdrop-blur-xs border-b border-[#E2E8F0]/70 flex flex-col gap-[4px]">
        <h2 className="text-[24px] font-bold leading-[32px] tracking-[-0.48px] text-[#0f172a]">
          Order Management
        </h2>
        <p className="text-[14px] font-normal leading-[20px] text-[#475569]">
          View, monitor and manage financing orders across merchants and customers.
        </p>
      </header>

      {/* Metrics */}
      <OrderMetrics metrics={metrics} />

      {/* Search & Filters */}
      <OrderFilters
        draftFilters={draftFilters}
        merchants={merchants}
        onChange={handleDraftChange}
        onApply={handleApplyFilters}
        onClear={handleClearFilters}
      />

      {/* Orders Table */}
      <OrdersTable
        orders={paginatedOrders}
        totalCount={orders.length}
        onDeleteClick={(order) => setDeleteTarget(order)}
        footer={
          <OrdersPagination
            page={page}
            rowsPerPage={rowsPerPage}
            totalItems={orders.length}
            onPageChange={setPage}
            onRowsChange={handleRowsChange}
          />
        }
      />

      {/* Delete Confirmation */}
      <DeleteOrderModal
        open={Boolean(deleteTarget)}
        orderId={deleteTarget?.orderId}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}
