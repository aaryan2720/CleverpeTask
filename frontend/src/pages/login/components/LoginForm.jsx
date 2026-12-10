import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Eye, EyeOff, Loader2, Lock, Mail, Shield } from 'lucide-react';
import { useAuth } from '../../../store/AuthContext';
import { loginAdmin } from '../service/loginService';

export default function LoginForm() {
  const navigate = useNavigate();
  const { login } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleForgotPassword = () => {
    toast('Contact your CleverPe super-admin to reset your password.', {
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
    <main className="flex min-h-screen flex-col items-center justify-center bg-white px-6 py-10 sm:px-10">
      {/* Compact Brand Header for Mobile/Tablet */}
      <div className="mb-8 flex items-center gap-3 lg:hidden">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#1D4ED8]">
          <span className="text-[18px] font-bold tracking-tight text-white">
            C
          </span>
        </div>
        <span className="text-[18px] font-semibold tracking-tight text-[#0F172A]">
          CleverPe
        </span>
      </div>

      <div className="w-full max-w-[410px] rounded-xl bg-white p-2 sm:p-4">
        <div>
          <p className="text-xs font-semibold tracking-[0.14em] text-[#1D4ED8] uppercase">
            CLEVERPE ADMIN PORTAL
          </p>
          <h1 className="mt-2 text-[28px] leading-[34px] font-bold tracking-[-0.02em] text-[#0F172A]">
            Welcome Back
          </h1>
          <p className="mt-2 text-sm text-[#475569]">
            Sign in to continue to your admin dashboard.
          </p>
        </div>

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

          {/* Sign In Button */}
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
  );
}
