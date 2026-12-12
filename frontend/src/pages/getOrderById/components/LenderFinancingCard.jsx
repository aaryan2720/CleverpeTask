import { formatINR } from '../../getAllOrders/utils/orderFormatters';

export default function LenderFinancingCard({ order }) {
  return (
    <section className="flex flex-col gap-[16px] rounded-[12px] border border-[#e2e8f0] bg-white p-[25px] shadow-[0px_1px_1px_#0000000d]">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#f1f5f9] pb-[9px]">
        <h3 className="text-[16px] font-semibold leading-[24px] text-[#0f172a]">
          Lender &amp; Financing Information
        </h3>
        <span className="inline-flex items-center rounded-full bg-[#eff6ff] px-[8px] py-[2px] text-[12px] font-medium leading-[16px] tracking-[0.12px] text-[#1d4ed8]">
          {order.financingProduct}
        </span>
      </div>

      <div className="grid grid-cols-1 gap-[16px] sm:grid-cols-3">
        <div className="flex flex-col gap-[4px]">
          <span className="text-[12px] font-medium leading-[16px] tracking-[0.12px] text-[#64748b]">
            Lender Name
          </span>
          <span className="text-[14px] font-medium leading-[20px] text-[#0f172a]">
            {order.lenderName}
          </span>
        </div>

        <div className="flex flex-col gap-[4px]">
          <span className="text-[12px] font-medium leading-[16px] tracking-[0.12px] text-[#64748b]">
            Financing Product
          </span>
          <span className="text-[14px] font-normal leading-[20px] text-[#0f172a]">
            {order.financingProduct}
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
            Order Amount
          </span>
          <span className="text-[14px] font-medium leading-[20px] text-[#0f172a]">
            {formatINR(order.orderAmount)}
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
            {formatINR(order.monthlyEmi)} / month
          </span>
        </div>
      </div>
    </section>
  );
}
