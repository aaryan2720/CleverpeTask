import { ArrowRight } from 'lucide-react';

export default function CustomerInfoCard({ order }) {
  return (
    <section className="flex flex-col gap-[16px] rounded-[12px] border border-[#e2e8f0] bg-white p-[25px] shadow-[0px_1px_1px_#0000000d]">
      <div className="flex items-center justify-between border-b border-[#f1f5f9] pb-[9px]">
        <h3 className="text-[16px] font-semibold leading-[24px] text-[#0f172a]">
          Customer Information
        </h3>
        <span className="inline-flex items-center gap-[4px] text-[12px] font-medium leading-[16px] tracking-[0.12px] text-[#1d4ed8]">
          <span>View Customer</span>
          <ArrowRight className="size-[14px]" />
        </span>
      </div>

      <div className="grid grid-cols-2 gap-[16px]">
        <div className="flex flex-col gap-[4px]">
          <span className="text-[12px] font-medium leading-[16px] tracking-[0.12px] text-[#64748b]">
            Customer Name
          </span>
          <span className="text-[14px] font-medium leading-[20px] text-[#0f172a]">
            {order.customerName}
          </span>
        </div>

        <div className="flex flex-col gap-[4px]">
          <span className="text-[12px] font-medium leading-[16px] tracking-[0.12px] text-[#64748b]">
            Customer ID
          </span>
          <span className="font-mono text-[13px] font-medium leading-[18px] text-[#1d4ed8]">
            {order.customerId}
          </span>
        </div>

        <div className="flex flex-col gap-[4px]">
          <span className="text-[12px] font-medium leading-[16px] tracking-[0.12px] text-[#64748b]">
            Phone Number
          </span>
          <span className="text-[14px] font-normal leading-[20px] text-[#0f172a]">
            {order.customerPhone}
          </span>
        </div>

        <div className="flex flex-col gap-[4px]">
          <span className="text-[12px] font-medium leading-[16px] tracking-[0.12px] text-[#64748b]">
            City
          </span>
          <span className="text-[14px] font-normal leading-[20px] text-[#0f172a]">
            {order.customerCity}
          </span>
        </div>

        <div className="col-span-2 flex flex-col gap-[4px]">
          <span className="text-[12px] font-medium leading-[16px] tracking-[0.12px] text-[#64748b]">
            Email
          </span>
          <span className="text-[14px] font-normal leading-[20px] text-[#0f172a]">
            {order.customerEmail}
          </span>
        </div>
      </div>
    </section>
  );
}
