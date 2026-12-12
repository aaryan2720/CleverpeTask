import { Loader2 } from 'lucide-react';

const VARIANT_CLASSES = {
  primary:
    'bg-[#1D4ED8] text-white shadow-sm hover:bg-[#0037B0] focus:ring-[#1D4ED8]/25',
  secondary:
    'border border-[#E2E8F0] bg-[#FFFFFF] text-[#334155] hover:bg-[#F8FAFC] hover:text-[#0F172A] focus:ring-[#1D4ED8]/20',
  danger:
    'bg-[#B91C1C] text-white shadow-sm hover:bg-[#991B1B] focus:ring-[#B91C1C]/25',
  ghost:
    'bg-transparent text-[#475569] hover:bg-[#F1F5F9] hover:text-[#0F172A] focus:ring-[#1D4ED8]/20',
};

const SIZE_CLASSES = {
  sm: 'px-3 py-1.5 text-xs',
  md: 'px-4 py-2 text-[13px]',
  lg: 'px-5 py-2.5 text-sm',
};

export default function Button({
  children,
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled = false,
  leftIcon = null,
  rightIcon = null,
  type = 'button',
  className = '',
  ...props
}) {
  const variantClass = VARIANT_CLASSES[variant] || VARIANT_CLASSES.primary;
  const sizeClass = SIZE_CLASSES[size] || SIZE_CLASSES.md;

  return (
    <button
      type={type}
      disabled={disabled || loading}
      className={`inline-flex cursor-pointer items-center justify-center gap-2 rounded-lg font-semibold transition duration-150 ease-out focus:outline-none focus:ring-2 disabled:cursor-not-allowed disabled:opacity-60 ${variantClass} ${sizeClass} ${className}`}
      {...props}
    >
      {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : leftIcon}
      <span>{children}</span>
      {!loading && rightIcon}
    </button>
  );
}
