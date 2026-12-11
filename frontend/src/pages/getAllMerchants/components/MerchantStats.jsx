import { useMemo } from 'react';
import { CalendarPlus, CheckCircle2, Store } from 'lucide-react';
import { INITIAL_MOCK_MERCHANTS } from '../service/merchantService';

export default function MerchantStats({ merchants = [], isLoading = false }) {
  const stats = useMemo(() => {
    const baseTotal = INITIAL_MOCK_MERCHANTS.length;
    const baseActive = INITIAL_MOCK_MERCHANTS.filter(
      (m) => m.status === 'Active'
    ).length;

    const total = Math.max(0, 328 + (merchants.length - baseTotal));
    const currentActive = merchants.filter((m) => m.status === 'Active').length;
    const active = Math.max(0, 312 + (currentActive - baseActive));
    const activePct = total > 0 ? ((active / total) * 100).toFixed(1) : '0.0';
    const newThisMonth = Math.max(0, 14 + (merchants.length - baseTotal));

    return { total, active, activePct, newThisMonth };
  }, [merchants]);

  return (
    <section
      aria-label="Merchant metrics"
      className="grid grid-cols-1 gap-4 md:grid-cols-3"
    >
      {/* Card 1: Total Merchants */}
      <div className="rounded-[10px] border border-[#E2E8F0] bg-[#FFFFFF] p-5 shadow-[0_1px_3px_rgba(15,23,42,0.04)]">
        <div className="flex items-center justify-between gap-3">
          <span className="text-[13px] font-medium text-[#475569]">
            Total Merchants
          </span>
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#EFF6FF] text-[#1D4ED8]">
            <Store className="h-4 w-4" strokeWidth={1.9} />
          </div>
        </div>
        {isLoading ? (
          <div className="mt-3 space-y-2 animate-pulse">
            <div className="h-7 w-16 rounded bg-[#F1F5F9]" />
            <div className="h-4 w-28 rounded bg-[#F1F5F9]" />
          </div>
        ) : (
          <>
            <p className="mt-2 text-[26px] leading-[32px] font-bold tracking-[-0.02em] text-[#0F172A] tabular-nums">
              {stats.total.toLocaleString('en-IN')}
            </p>
            <div className="mt-3 flex items-center gap-2">
              <span className="inline-flex items-center rounded-full bg-[#DCFCE7] px-2 py-0.5 text-[11px] font-semibold text-[#166534] tabular-nums">
                +6.5%
              </span>
              <span className="text-xs text-[#64748B]">vs previous month</span>
            </div>
          </>
        )}
      </div>

      {/* Card 2: Active Merchants */}
      <div className="rounded-[10px] border border-[#E2E8F0] bg-[#FFFFFF] p-5 shadow-[0_1px_3px_rgba(15,23,42,0.04)]">
        <div className="flex items-center justify-between gap-3">
          <span className="text-[13px] font-medium text-[#475569]">
            Active Merchants
          </span>
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#EFF6FF] text-[#1D4ED8]">
            <CheckCircle2 className="h-4 w-4" strokeWidth={1.9} />
          </div>
        </div>
        {isLoading ? (
          <div className="mt-3 space-y-2 animate-pulse">
            <div className="h-7 w-16 rounded bg-[#F1F5F9]" />
            <div className="h-4 w-32 rounded bg-[#F1F5F9]" />
          </div>
        ) : (
          <>
            <p className="mt-2 text-[26px] leading-[32px] font-bold tracking-[-0.02em] text-[#0F172A] tabular-nums">
              {stats.active.toLocaleString('en-IN')}
            </p>
            <div className="mt-3 flex items-center gap-2">
              <span className="inline-flex items-center rounded-full bg-[#DBEAFE] px-2 py-0.5 text-[11px] font-semibold text-[#1E40AF] tabular-nums">
                {stats.activePct}%
              </span>
              <span className="text-xs text-[#64748B]">
                of registered merchants
              </span>
            </div>
          </>
        )}
      </div>

      {/* Card 3: New Merchants This Month */}
      <div className="rounded-[10px] border border-[#E2E8F0] bg-[#FFFFFF] p-5 shadow-[0_1px_3px_rgba(15,23,42,0.04)]">
        <div className="flex items-center justify-between gap-3">
          <span className="text-[13px] font-medium text-[#475569]">
            New Merchants This Month
          </span>
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#EFF6FF] text-[#1D4ED8]">
            <CalendarPlus className="h-4 w-4" strokeWidth={1.9} />
          </div>
        </div>
        {isLoading ? (
          <div className="mt-3 space-y-2 animate-pulse">
            <div className="h-7 w-12 rounded bg-[#F1F5F9]" />
            <div className="h-4 w-24 rounded bg-[#F1F5F9]" />
          </div>
        ) : (
          <>
            <p className="mt-2 text-[26px] leading-[32px] font-bold tracking-[-0.02em] text-[#0F172A] tabular-nums">
              {stats.newThisMonth}
            </p>
            <div className="mt-3 flex items-center gap-2">
              <span className="inline-flex items-center rounded-full bg-[#DCFCE7] px-2 py-0.5 text-[11px] font-semibold text-[#166534] tabular-nums">
                +3
              </span>
              <span className="text-xs text-[#64748B]">vs last month</span>
            </div>
          </>
        )}
      </div>
    </section>
  );
}
