const STATUS_STYLES = {
  Active: {
    bg: 'bg-[#ecfdf5]',
    text: 'text-[#15803d]',
    dot: 'bg-[#15803d]',
  },
  Inactive: {
    bg: 'bg-[#fef2f2]',
    text: 'text-[#dc2626]',
    dot: 'bg-[#dc2626]',
  },
  Completed: {
    bg: 'bg-[#ecfdf5]',
    text: 'text-[#15803d]',
    dot: 'bg-[#15803d]',
  },
  Processing: {
    bg: 'bg-[#eff6ff]',
    text: 'text-[#1d4ed8]',
    dot: 'bg-[#1d4ed8]',
  },
  Pending: {
    bg: 'bg-[#fffbeb]',
    text: 'text-[#b45309]',
    dot: 'bg-[#b45309]',
  },
  Cancelled: {
    bg: 'bg-[#fef2f2]',
    text: 'text-[#dc2626]',
    dot: 'bg-[#dc2626]',
  },
  Failed: {
    bg: 'bg-[#fef2f2]',
    text: 'text-[#dc2626]',
    dot: 'bg-[#dc2626]',
  },
};

export default function StatusBadge({ status, prefix = '', showDot = true }) {
  const style = STATUS_STYLES[status] || STATUS_STYLES.Pending;

  return (
    <span
      className={`inline-flex items-center gap-[6px] rounded-full px-[10px] py-[4px] text-[12px] font-medium leading-[16px] tracking-[0.12px] whitespace-nowrap ${style.bg} ${style.text}`}
    >
      {showDot && <span className={`size-[6px] rounded-full shrink-0 ${style.dot}`} />}
      {prefix ? `${prefix}: ${status}` : status}
    </span>
  );
}
