import SettlementFlowGraphic from './SettlementFlowGraphic';
import { Zap } from 'lucide-react';


export default function LoginBrandPanel() {
  return (
    <section
      aria-label="CleverPe platform overview"
      className="relative hidden lg:flex flex-col justify-between overflow-hidden bg-[#0F172A] px-12 py-10 text-[#F8FAFC]"
    >
      {/* Subtle ambient radial glows */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 -right-24 h-[460px] w-[460px] rounded-full bg-[#1D4ED8]/25 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-10 -left-24 h-[340px] w-[340px] rounded-full bg-[#3B82F6]/15 blur-3xl"
      />

      {/* Top CleverPe Logo */}
      <div className="relative z-10 flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#1D4ED8] shadow-[0_0_24px_rgba(29,78,216,0.45)]">
          <span className="text-[18px] font-bold tracking-tight text-white">
            C
          </span>
        </div>
        <span className="text-[18px] font-semibold tracking-tight text-[#F8FAFC]">
          CleverPe
        </span>
      </div>

      {/* Center Connected Metric Cards */}
      <SettlementFlowGraphic />

      {/* Bottom Headline */}
      <div className="relative z-10 max-w-md">
        <h2 className="text-3xl xl:text-[34px] font-bold tracking-[-0.02em] text-[#F8FAFC] leading-[1.18]">
          Smarter Payments.
          <br />
          Better Business.
        </h2>
        <p className="mt-3 text-sm leading-relaxed text-[#94A3B8]">
          Your central workspace to monitor merchants, manage orders and track
          business performance.
        </p>
      </div>
    </section>
  );
}
