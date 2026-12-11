import StatusBadge from '../../../components/StatusBadge';
import { formatDisplayDate, formatINR } from '../../getAllOrders/utils/orderFormatters';

export default function SettlementInfoCard({ order }) {
  return (
    <section className="flex flex-col gap-[16px] rounded-[12px] border border-[#e2e8f0] bg-white p-[25px] shadow-[0px_1px_1px_#0000000d]">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#f1f5f9] pb-[9px]">
        <div className="flex flex-col gap-[4px]">
          <div className="flex flex-wrap items-center gap-[8px]">
            <h3 className="text-[16px] font-semibold leading-[24px] text-[#0f172a]">
              Merchant Settlement Information
            </h3>
            <span className="inline-flex items-center rounded-full bg-[#eff6ff] px-[8px] py-[2px] text-[12px] font-medium leading-[16px] tracking-[0.12px] text-[#1d4ed8]">
              Lender → Merchant
            </span>
          </div>
          <p className="text-[13px] font-normal leading-[18px] text-[#475569]">
            The settlement represents the amount paid by the lender ({order.lenderName}) to the
            merchant ({order.merchantName}) on behalf of the customer.
          </p>
        </div>

        <StatusBadge status={order.settlementStatus} prefix="Settlement" />
      </div>

      <div className="grid grid-cols-1 gap-[16px] sm:grid-cols-2 lg:grid-cols-5">
        <div className="flex flex-col gap-[4px]">
          <span className="text-[12px] font-medium leading-[16px] tracking-[0.12px] text-[#64748b]">
            Merchant Settlement Amount
          </span>
          <span className="text-[18px] font-semibold leading-[26px] tracking-[-0.18px] text-[#0f172a]">
            {formatINR(order.settlementAmount)}
          </span>
        </div>

        <div className="flex flex-col gap-[4px]">
          <span className="text-[12px] font-medium leading-[16px] tracking-[0.12px] text-[#64748b]">
            Down Payment
          </span>
          <span className="text-[14px] font-normal leading-[20px] text-[#0f172a]">
            {formatINR(order.downPayment)}
          </span>
        </div>

        <div className="flex flex-col gap-[4px]">
          <span className="text-[12px] font-medium leading-[16px] tracking-[0.12px] text-[#64748b]">
            Monthly EMI Amount
          </span>
          <span className="text-[14px] font-normal leading-[20px] text-[#0f172a]">
            {formatINR(order.monthlyEmi)}
          </span>
        </div>

        <div className="flex flex-col gap-[4px]">
          <span className="text-[12px] font-medium leading-[16px] tracking-[0.12px] text-[#64748b]">
            Settlement Payment Status
          </span>
          <div className="pt-[3px]">
            <StatusBadge status={order.settlementStatus} />
          </div>
        </div>

        <div className="flex flex-col gap-[4px]">
          <span className="text-[12px] font-medium leading-[16px] tracking-[0.12px] text-[#64748b]">
            Settlement Date
          </span>
          <span className="text-[14px] font-normal leading-[20px] text-[#0f172a]">
            {order.settlementDate ? formatDisplayDate(order.settlementDate) : 'Pending'}
          </span>
        </div>
      </div>
    </section>
  );
}
