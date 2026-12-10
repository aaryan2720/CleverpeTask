const BADGE_VARIANTS = {
  success: {
    pill: 'bg-[#DCFCE7] text-[#166534]',
    dot: 'bg-[#15803D]',
  },
  warning: {
    pill: 'bg-[#FEF3C7] text-[#92400E]',
    dot: 'bg-[#B45309]',
  },
  info: {
    pill: 'bg-[#DBEAFE] text-[#1E40AF]',
    dot: 'bg-[#1D4ED8]',
  },
  error: {
    pill: 'bg-[#FEE2E2] text-[#991B1B]',
    dot: 'bg-[#B91C1C]',
  },
  neutral: {
    pill: 'bg-[#F1F5F9] text-[#475569]',
    dot: 'bg-[#64748B]',
  },
};

export default function Badge({
  children,
  variant = 'neutral',
  showDot = true,
  className = '',
}) {
  const styles = BADGE_VARIANTS[variant] || BADGE_VARIANTS.neutral;

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[12px] font-medium ${styles.pill} ${className}`}
    >
      {showDot && (
        <span className={`h-1.5 w-1.5 rounded-full ${styles.dot}`} />
      )}
      <span>{children}</span>
    </span>
  );
}
