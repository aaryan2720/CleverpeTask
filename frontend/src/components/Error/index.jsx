import { AlertCircle, Inbox, Lock, RotateCcw, ServerCrash } from 'lucide-react';

const STATUS_PRESETS = {
  401: {
    icon: Lock,
    title: 'Unauthorized Access (401)',
    description: 'Your session has expired or you do not have permission to view this resource.',
    iconBg: 'bg-[#FEF3C7] text-[#B45309]',
  },
  404: {
    icon: AlertCircle,
    title: 'Resource Not Found (404)',
    description: 'The requested record or page could not be found.',
    iconBg: 'bg-[#DBEAFE] text-[#1D4ED8]',
  },
  500: {
    icon: ServerCrash,
    title: 'Server Error (500)',
    description: 'Something went wrong on our servers. Please try again in a moment.',
    iconBg: 'bg-[#FEE2E2] text-[#B91C1C]',
  },
  empty: {
    icon: Inbox,
    title: 'No Records Found',
    description: 'There are currently no items matching your criteria.',
    iconBg: 'bg-[#F1F5F9] text-[#64748B]',
  },
};

export default function ErrorState({
  status = 500,
  title,
  message,
  onAction,
  actionLabel = 'Try Again',
  className = '',
}) {
  const preset = STATUS_PRESETS[status] || STATUS_PRESETS[500];
  const Icon = preset.icon;

  return (
    <div
      role={status === 'empty' ? 'status' : 'alert'}
      className={`flex flex-col items-center justify-center rounded-[10px] border border-[#E2E8F0] bg-[#FFFFFF] px-6 py-12 text-center shadow-[0_1px_3px_rgba(15,23,42,0.04)] ${className}`}
    >
      <div
        className={`flex h-12 w-12 items-center justify-center rounded-full ${preset.iconBg}`}
      >
        <Icon className="h-5 w-5" />
      </div>
      <h3 className="mt-4 text-[15px] font-semibold text-[#0F172A]">
        {title || preset.title}
      </h3>
      <p className="mt-1 max-w-md text-[13px] text-[#64748B]">
        {message || preset.description}
      </p>
      {onAction && (
        <button
          type="button"
          onClick={onAction}
          className="mt-5 inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[#E2E8F0] bg-[#FFFFFF] px-4 py-2 text-xs font-semibold text-[#1D4ED8] transition duration-150 ease-out hover:bg-[#EFF6FF]"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          <span>{actionLabel}</span>
        </button>
      )}
    </div>
  );
}
