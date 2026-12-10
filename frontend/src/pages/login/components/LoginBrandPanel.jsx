import { ArrowRight } from 'lucide-react';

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
      <div className="relative z-10 my-auto flex items-center justify-center py-8">
        <div className="relative h-[340px] w-[490px] shrink-0 scale-90 xl:scale-100">
          {/* Concentric orbital rings & connector curves */}
          <svg
            aria-hidden="true"
            viewBox="0 0 490 340"
            className="pointer-events-none absolute inset-0 h-full w-full"
            fill="none"
          >
            <circle
              cx="245"
              cy="170"
              r="146"
              stroke="rgba(148, 163, 184, 0.28)"
              strokeWidth="1"
              strokeDasharray="3 5"
            />
            <circle
              cx="245"
              cy="170"
              r="92"
              stroke="rgba(148, 163, 184, 0.22)"
              strokeWidth="1"
            />

            {/* Left connector to Settlement Flow */}
            <path
              d="M164 172 C188 172, 198 164, 217 168"
              stroke="rgba(96, 165, 250, 0.55)"
              strokeWidth="1.5"
              strokeLinecap="round"
            />
            <circle cx="164" cy="172" r="3.5" fill="#60A5FA" />

            {/* Top-right connector to Active Merchants */}
            <path
              d="M273 165 C298 165, 312 148, 326 130"
              stroke="rgba(96, 165, 250, 0.55)"
              strokeWidth="1.5"
              strokeLinecap="round"
            />
            <circle cx="326" cy="130" r="3.5" fill="#60A5FA" />

            {/* Bottom-right dashed connector to Gateway Health */}
            <path
              d="M273 175 C296 177, 308 188, 318 202"
              stroke="rgba(148, 163, 184, 0.38)"
              strokeWidth="1.5"
              strokeDasharray="3 4"
              strokeLinecap="round"
            />
          </svg>

          {/* Central Blue Hub */}
          <div className="absolute left-1/2 top-1/2 z-20 flex h-14 w-14 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-2xl bg-[#1D4ED8] shadow-[0_0_40px_rgba(29,78,216,0.65)] ring-1 ring-[#60A5FA]/40">
            <ArrowRight className="h-6 w-6 text-white" strokeWidth={2.2} />
          </div>

          {/* Card 1: Settlement Flow */}
          <div className="absolute left-0 top-1/2 z-20 w-[164px] -translate-y-1/2 rounded-xl border border-white/10 bg-[#1E293B]/85 p-3.5 shadow-2xl backdrop-blur-md">
            <p className="text-[11px] font-semibold tracking-[0.03em] text-[#94A3B8] uppercase">
              Settlement Flow
            </p>
            <p className="mt-1 text-lg font-bold tracking-tight text-[#F8FAFC] tabular-nums">
              ₹482,910
            </p>
            <svg
              viewBox="0 0 130 32"
              className="mt-2 h-7 w-full"
              fill="none"
              aria-hidden="true"
            >
              <defs>
                <linearGradient
                  id="settlementArea"
                  x1="0"
                  y1="0"
                  x2="0"
                  y2="1"
                >
                  <stop offset="0%" stopColor="#60A5FA" stopOpacity="0.35" />
                  <stop offset="100%" stopColor="#60A5FA" stopOpacity="0" />
                </linearGradient>
              </defs>
              <path
                d="M2 27 C24 25, 40 20, 58 17 C76 14, 92 7, 128 6 L128 31 L2 31 Z"
                fill="url(#settlementArea)"
              />
              <path
                d="M2 27 C24 25, 40 20, 58 17 C76 14, 92 7, 128 6"
                stroke="#60A5FA"
                strokeWidth="2"
                strokeLinecap="round"
              />
            </svg>
          </div>

          {/* Card 2: Active Merchants */}
          <div className="absolute right-0 top-[34px] z-20 w-[174px] rounded-xl border border-white/10 bg-[#1E293B]/85 p-3.5 shadow-2xl backdrop-blur-md">
            <p className="text-[11px] font-semibold tracking-[0.03em] text-[#94A3B8] uppercase">
              Active Merchants
            </p>
            <p className="mt-1 text-lg font-bold tracking-tight text-[#F8FAFC] tabular-nums">
              1,842
            </p>
            <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-[#334155]">
              <div className="h-full w-[74%] rounded-full bg-gradient-to-r from-[#1D4ED8] to-[#60A5FA]" />
            </div>
          </div>

          {/* Card 3: Gateway Health */}
          <div className="absolute right-0 bottom-[34px] z-20 w-[184px] rounded-xl border border-white/10 bg-[#1E293B]/85 p-3.5 shadow-2xl backdrop-blur-md">
            <p className="text-[11px] font-semibold tracking-[0.03em] text-[#94A3B8] uppercase">
              Gateway Health
            </p>
            <div className="mt-1 flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-[#22C55E] shadow-[0_0_8px_rgba(34,197,94,0.75)]" />
              <span className="text-sm font-semibold text-[#F8FAFC] tabular-nums">
                99.98% Uptime
              </span>
            </div>
            <div aria-hidden="true" className="mt-3 flex h-5 items-end gap-1.5">
              <span className="h-2.5 w-4 rounded-[3px] bg-[#334155]" />
              <span className="h-3.5 w-4 rounded-[3px] bg-[#1D4ED8]" />
              <span className="h-4.5 w-4 rounded-[3px] bg-[#60A5FA]" />
              <span className="h-3.5 w-4 rounded-[3px] bg-[#2563EB]" />
              <span className="h-5 w-4 rounded-[3px] bg-[#60A5FA]" />
            </div>
          </div>
        </div>
      </div>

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
