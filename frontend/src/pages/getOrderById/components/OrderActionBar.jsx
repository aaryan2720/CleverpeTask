import { Link } from 'react-router-dom';
import { ArrowLeft, Trash2, Pencil } from 'lucide-react';
import StatusBadge from '../../../components/StatusBadge';

export default function OrderActionBar({ order, onDeleteClick }) {
  return (
    <section className="flex flex-wrap items-center justify-between gap-4">
      <div className="flex flex-col gap-[4px]">
        <Link
          to="/orders"
          className="inline-flex items-center gap-[4px] text-[12px] font-medium leading-[16px] tracking-[0.12px] text-[#475569] hover:text-[#0f172a]"
        >
          <ArrowLeft className="size-[16px]" />
          <span>Back to Orders</span>
        </Link>
        <div className="flex flex-wrap items-center gap-[8px]">
          <h2 className="font-mono text-[24px] font-semibold leading-[32px] tracking-[-0.48px] text-[#0f172a]">
            #{order.orderId}
          </h2>
          <StatusBadge status={order.orderStatus} prefix="Order" />
        </div>
      </div>

      <div className="flex items-center gap-[8px]">
        <button
          type="button"
          onClick={onDeleteClick}
          className="inline-flex items-center gap-[6px] rounded-[8px] border border-[#e2e8f0] bg-white px-[17px] py-[9px] text-[14px] font-medium leading-[20px] text-[#dc2626] transition-colors hover:bg-[#fef2f2] cursor-pointer"
        >
          <Trash2 className="size-[16px]" />
          <span>Delete Order</span>
        </button>
        <Link
          to={`/orders/${order.id}/edit`}
          className="inline-flex items-center gap-[6px] rounded-[8px] bg-[#1d4ed8] px-[16px] py-[9px] text-[14px] font-medium leading-[20px] text-white shadow-[0px_1px_1px_#0000000d] transition-colors hover:bg-[#0037b0]"
        >
          <Pencil className="size-[16px]" />
          <span>Edit Order</span>
        </Link>
      </div>
    </section>
  );
}
