import { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import {
  ArrowRight,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  Mail,
  Shield,
  Zap,
} from 'lucide-react';
import { loginAdmin } from '../../api/authApi';
import { useAuth } from '../../store/AuthContext';

export default function Login() {
  const navigate = useNavigate();
  const { isAuthenticated, login } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  const handleForgotPassword = () => {
    toast('Contact your CleverPe Team B super-admin to reset your password.', {
      icon: '🔐',
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!email.trim() || !password) {
      toast.error('Please enter both your email address and password.');
      return;
    }

    setIsSubmitting(true);
    try {
      const { token, user } = await loginAdmin({ email, password });
      login({ user, token }, rememberMe);
      toast.success(`Welcome back, ${user?.name || 'Admin'}!`);
      navigate('/dashboard', { replace: true });
    } catch (error) {
      toast.error(error?.message || 'Unable to sign in. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen w-full grid grid-cols-1 lg:grid-cols-2 bg-white">
      {/* Left Brand & Metrics Panel */}
      <section
        aria-label="CleverPe platform overview"
        className="relative hidden lg:flex flex-col justify-between overflow-hidden bg-[#0F172A] px-12 py-10 text-[#F8FAFC]"
      >
        {/* Subtle ambient radial glows using Brand & Accent Blues */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 -right-24 h-[460px] w-[460px] rounded-full bg-[#1D4ED8]/25 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute bottom-10 -left-24 h-[340px] w-[340px] rounded-full bg-[#3B82F6]/15 blur-3xl"
        />

        {/* Top Brand + Team B Badge */}
        <div className="relative z-10 flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#1D4ED8] shadow-[0_0_24px_rgba(29,78,216,0.45)]">
            <Zap className="h-4.5 w-4.5 text-white" strokeWidth={2.3} />
          </div>
          <div className="flex items-center gap-2.5">
            <span className="text-[17px] font-semibold tracking-tight text-[#F8FAFC]">
              CleverPe
            </span>
            <span className="inline-flex items-center rounded-full border border-[#3B82F6]/35 bg-[#1E293B] px-2.5 py-0.5 text-xs font-medium text-[#93C5FD]">
              Team B
            </span>
          </div>
        </div>

        {/* Center Floating Fintech Metric Cards */}
        <div className="relative z-10 my-auto flex items-center justify-center py-8">
          <div className="relative h-[340px] w-[490px] shrink-0 scale-90 xl:scale-100">
            {/* Orbital rings & connector lines (mathematically aligned to 490x340) */}
            <svg
              aria-hidden="true"
              viewBox="0 0 490 340"
              className="pointer-events-none absolute inset-0 h-full w-full"
              fill="none"
            >
              {/* Concentric orbital circles */}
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

            {/* Central Blue Action Hub */}
            <div className="absolute left-1/2 top-1/2 z-20 flex h-14 w-14 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-2xl bg-[#1D4ED8] shadow-[0_0_40px_rgba(29,78,216,0.65)] ring-1 ring-[#60A5FA]/40">
              <ArrowRight className="h-6 w-6 text-white" strokeWidth={2.2} />
            </div>

            {/* Card 1: Settlement Flow */}
            <div className="absolute left-0 top-1/2 z-20 w-[164px] -translate-y-1/2 rounded-xl border border-white/10 bg-[#1E293B]/85 p-3.5 shadow-2xl backdrop-blur-md">
              <p className="text-[11px] font-semibold tracking-[0.03em] text-[#94A3B8] uppercase">
                Settlement Flow
              </p>
              <p className="mt-1 text-lg font-bold tracking-tight text-[#F8FAFC] tabular-nums">
                ₹48,20,100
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
              <div
                aria-hidden="true"
                className="mt-3 flex h-5 items-end gap-1.5"
              >
                <span className="h-2.5 w-4 rounded-[3px] bg-[#334155]" />
                <span className="h-3.5 w-4 rounded-[3px] bg-[#1D4ED8]" />
                <span className="h-4.5 w-4 rounded-[3px] bg-[#60A5FA]" />
                <span className="h-3.5 w-4 rounded-[3px] bg-[#2563EB]" />
                <span className="h-5 w-4 rounded-[3px] bg-[#60A5FA]" />
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Value Proposition */}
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

      {/* Right Sign-In Panel */}
      <main className="flex min-h-screen flex-col items-center justify-center bg-white px-6 py-10 sm:px-10">
        {/* Compact Brand Header for Mobile/Tablet */}
        <div className="mb-8 flex items-center gap-2.5 lg:hidden">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#1D4ED8]">
            <Zap className="h-4.5 w-4.5 text-white" strokeWidth={2.3} />
          </div>
          <span className="text-lg font-bold text-[#0F172A]">CleverPe</span>
          <span className="rounded-full bg-[#EFF6FF] px-2.5 py-0.5 text-xs font-semibold text-[#1D4ED8]">
            Team B
          </span>
        </div>

        <div className="w-full max-w-[410px] rounded-xl bg-white p-2 sm:p-4">
          {/* Eyebrow & Heading */}
          <div>
            <p className="text-xs font-semibold tracking-[0.14em] text-[#1D4ED8] uppercase">
              Team B Admin Portal
            </p>
            <h1 className="mt-2 text-[28px] leading-[34px] font-bold tracking-[-0.02em] text-[#0F172A]">
              Welcome Back
            </h1>
            <p className="mt-2 text-sm text-[#475569]">
              Sign in to continue to your admin dashboard.
            </p>
          </div>

          {/* Login Form */}
          <form onSubmit={handleSubmit} className="mt-8 space-y-5" noValidate>
            {/* Email Field */}
            <div>
              <label
                htmlFor="admin-email"
                className="block text-sm font-medium text-[#0F172A]"
              >
                Email Address
              </label>
              <div className="relative mt-1.5">
                <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4.5 w-4.5 -translate-y-1/2 text-[#64748B]" />
                <input
                  id="admin-email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your admin email"
                  className="w-full rounded-lg border border-[#E2E8F0] bg-white py-2.5 pr-4 pl-10 text-sm text-[#0F172A] placeholder:text-[#94A3B8] transition duration-150 ease-out focus:border-[#1D4ED8] focus:outline-none focus:ring-3 focus:ring-[#1D4ED8]/15"
                />
              </div>
            </div>

            {/* Password Field */}
            <div>
              <label
                htmlFor="admin-password"
                className="block text-sm font-medium text-[#0F172A]"
              >
                Password
              </label>
              <div className="relative mt-1.5">
                <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4.5 w-4.5 -translate-y-1/2 text-[#64748B]" />
                <input
                  id="admin-password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="w-full rounded-lg border border-[#E2E8F0] bg-white py-2.5 pr-11 pl-10 text-sm text-[#0F172A] placeholder:text-[#94A3B8] transition duration-150 ease-out focus:border-[#1D4ED8] focus:outline-none focus:ring-3 focus:ring-[#1D4ED8]/15"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-3 top-1/2 -translate-y-1/2 rounded p-1 text-[#64748B] transition duration-150 ease-out hover:text-[#0F172A] focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/30"
                >
                  {showPassword ? (
                    <EyeOff className="h-4.5 w-4.5" />
                  ) : (
                    <Eye className="h-4.5 w-4.5" />
                  )}
                </button>
              </div>
            </div>

            {/* Remember Me & Forgot Password */}
            <div className="flex items-center justify-between pt-0.5">
              <label
                htmlFor="remember-me"
                className="inline-flex cursor-pointer items-center gap-2 text-sm text-[#475569] select-none"
              >
                <input
                  id="remember-me"
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="h-4 w-4 rounded border-[#E2E8F0] accent-[#1D4ED8] text-[#1D4ED8] focus:ring-[#1D4ED8]"
                />
                <span>Remember Me</span>
              </label>

              <button
                type="button"
                onClick={handleForgotPassword}
                className="text-sm font-medium text-[#1D4ED8] transition duration-150 ease-out hover:text-[#0037B0] hover:underline focus:outline-none"
              >
                Forgot Password?
              </button>
            </div>

            {/* Primary Sign In Button */}
            <div className="pt-1">
              <button
                type="submit"
                disabled={isSubmitting}
                className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-[#1D4ED8] px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition duration-150 ease-out hover:bg-[#0037B0] focus:outline-none focus:ring-3 focus:ring-[#1D4ED8]/30 disabled:cursor-not-allowed disabled:opacity-70"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>Signing In...</span>
                  </>
                ) : (
                  <span>Sign In</span>
                )}
              </button>
            </div>
          </form>

          {/* Security Footer */}
          <div className="mt-7 border-t border-[#E2E8F0] pt-4">
            <p className="flex items-center justify-center gap-2 text-[13px] text-[#475569]">
              <Shield className="h-4 w-4 shrink-0 text-[#1D4ED8]" />
              <span>Secure access to the CleverPe Admin Portal.</span>
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}
