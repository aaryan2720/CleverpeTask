import StatusBadge from '../../../components/StatusBadge';
import { formatDisplayDate, formatINR } from '../../getAllOrders/utils/orderFormatters';

export default function OrderOverviewCard({ order }) {
  return (
    <section className="flex flex-col gap-[16px] rounded-[12px] border border-[#e2e8f0] bg-white p-[25px] shadow-[0px_1px_1px_#0000000d]">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#f1f5f9] pb-[9px]">
        <h3 className="text-[16px] font-semibold leading-[24px] text-[#0f172a]">Order Overview</h3>
        <span className="text-[13px] font-normal leading-[18px] text-[#64748b]">
          Placed on {formatDisplayDate(order.orderDate)}
        </span>
      </div>

      <div className="grid grid-cols-1 gap-[24px] sm:grid-cols-2 lg:grid-cols-5">
        <div className="flex flex-col gap-[4px]">
          <span className="text-[12px] font-medium leading-[16px] tracking-[0.12px] text-[#64748b]">
            Order ID
          </span>
          <span className="font-mono text-[13px] font-medium leading-[18px] text-[#1d4ed8]">
            #{order.orderId}
          </span>
        </div>

        <div className="flex flex-col gap-[4px]">
          <span className="text-[12px] font-medium leading-[16px] tracking-[0.12px] text-[#64748b]">
            Order Date
          </span>
          <span className="text-[14px] font-normal leading-[20px] text-[#0f172a]">
            {formatDisplayDate(order.orderDate)}
          </span>
        </div>

        <div className="flex flex-col gap-[4px]">
          <span className="text-[12px] font-medium leading-[16px] tracking-[0.12px] text-[#64748b]">
            Order Amount
          </span>
          <span className="text-[28px] font-bold leading-[34px] tracking-[-0.56px] text-[#0f172a]">
            {formatINR(order.orderAmount)}
          </span>
        </div>

        <div className="flex flex-col gap-[4px]">
          <span className="text-[12px] font-medium leading-[16px] tracking-[0.12px] text-[#64748b]">
            Financing Scheme
          </span>
          <span className="text-[14px] font-normal leading-[20px] text-[#0f172a]">
            {order.financingScheme}
          </span>
        </div>

        <div className="flex flex-col gap-[4px]">
          <span className="text-[12px] font-medium leading-[16px] tracking-[0.12px] text-[#64748b]">
            Order Status
          </span>
          <div className="pt-[3px]">
            <StatusBadge status={order.orderStatus} />
          </div>
        </div>
      </div>
    </section>
  );
}
