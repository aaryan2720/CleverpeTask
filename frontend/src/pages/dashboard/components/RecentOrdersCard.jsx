import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import Badge from '../../../components/Badge';
import Table from '../../../components/Table';

const STATUS_VARIANT_MAP = {
  Completed: 'success',
  Processing: 'info',
  Pending: 'warning',
  Cancelled: 'error',
};

const ORDER_TABLE_HEADERS = [
  {
    key: 'id',
    label: 'Order ID',
    cellClassName: 'font-mono font-medium text-[#1D4ED8]',
  },
  {
    key: 'customer',
    label: 'Customer',
    cellClassName: 'font-medium text-[#0F172A]',
  },
  {
    key: 'merchant',
    label: 'Merchant',
    cellClassName: 'text-[#475569]',
  },
  {
    key: 'lender',
    label: 'Lender',
    cellClassName: 'text-[#475569]',
    render: (row) => row.lender || 'Axis Finance',
  },
  {
    key: 'date',
    label: 'Order Date',
    cellClassName: 'text-[#64748B] tabular-nums',
  },
  {
    key: 'amount',
    label: 'Order Amount',
    align: 'right',
    cellClassName: 'font-semibold text-[#0F172A] tabular-nums',
  },
  {
    key: 'status',
    label: 'Status',
    align: 'right',
    render: (row) => (
      <Badge variant={STATUS_VARIANT_MAP[row.status] || 'neutral'}>
        {row.status}
      </Badge>
    ),
  },
];

export default function RecentOrdersCard({ orders = [], isLoading = false }) {
  return (
    <section
      aria-label="Recent orders"
      className="overflow-hidden rounded-[10px] border border-[#E2E8F0] bg-[#FFFFFF] shadow-[0_1px_3px_rgba(15,23,42,0.04)]"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 px-6 py-5">
        <div>
          <h2 className="text-[16px] leading-[22px] font-semibold tracking-[-0.01em] text-[#0F172A]">
            Recent Orders
          </h2>
          <p className="mt-1 text-[13px] text-[#64748B]">
            Latest financing transactions across CleverPe merchants
          </p>
        </div>
        <Link
          to="/orders"
          className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-[#1D4ED8] transition duration-150 ease-out hover:text-[#0037B0]"
        >
          <span>View All</span>
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      <Table
        headers={ORDER_TABLE_HEADERS}
        data={orders}
        rowKey="id"
        loading={isLoading && !orders.length}
        skeletonRows={5}
        minWidthClass="min-w-[820px]"
      />
    </section>
  );
}
