import { ChevronRight } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function ReportsHeader() {
  return (
    <header className="sticky top-0 z-20 border-b border-[#e2e8f0] bg-white/95 backdrop-blur-xs px-[24px] pt-[16px] pb-[17px]">
      <div className="flex flex-col gap-[4px]">
        <nav className="flex items-center gap-[4px] text-[12px] font-medium leading-[16px] tracking-[0.2px]">
          <Link to="/orders" className="text-[#475569] hover:text-[#0f172a]">
            Dashboard
          </Link>
          <ChevronRight className="size-[14px] text-[#64748b]" />
          <span className="text-[#0f172a]">Reports &amp; Settlements</span>
        </nav>

        <h1 className="text-[24px] font-bold leading-[32px] tracking-[-0.5px] text-[#0f172a]">
          Reports &amp; Settlements
        </h1>

        <p className="text-[13px] font-normal leading-[18px] text-[#475569]">
          Generate, review and download merchant settlement reports.
        </p>
      </div>
    </header>
  );
}
