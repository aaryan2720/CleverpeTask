import { useEffect } from 'react';
import { Landmark, X } from 'lucide-react';
import Button from '../../../components/Button';
import StatusBadge from '../../../components/StatusBadge';
import { formatINR } from '../../../utils/currencyUtils';

export default function LenderDetailsModal({ lender, onClose }) {
  useEffect(() => {
    const handleEsc = (e) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleEsc);
    return () => document.removeEventListener('keydown', handleEsc);
  }, [onClose]);

  const metrics = [
    {
      label: 'Total Associated Orders',
      value: (lender?.associatedOrders ?? 0).toLocaleString('en-IN'),
      cardClass: 'border-[#E2E8F0] bg-[#FFFFFF]',
      valueClass: 'text-[#0F172A]',
      labelClass: 'text-[#64748B]',
    },
    {
      label: 'Total Order Value',
      value: formatINR(lender?.totalOrderValue ?? 0),
      cardClass: 'border-[#E2E8F0] bg-[#FFFFFF]',
      valueClass: 'text-[#0F172A]',
      labelClass: 'text-[#64748B]',
    },
    {
      label: 'Paid Orders',
      value: (lender?.paidOrders ?? 0).toLocaleString('en-IN'),
      cardClass: 'border-[#BBF7D0] bg-[#F0FDF4]/60',
      valueClass: 'text-[#15803D]',
      labelClass: 'text-[#15803D]',
    },
    {
      label: 'Pending Orders',
      value: (lender?.pendingOrders ?? 0).toLocaleString('en-IN'),
      cardClass: 'border-[#FDE68A] bg-[#FFFBEB]/60',
      valueClass: 'text-[#B45309]',
      labelClass: 'text-[#B45309]',
    },
    {
      label: 'Failed Orders',
      value: (lender?.failedOrders ?? 0).toLocaleString('en-IN'),
      cardClass: 'border-[#FECACA] bg-[#FEF2F2]/60',
      valueClass: 'text-[#DC2626]',
      labelClass: 'text-[#DC2626]',
    },
  ];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="lender-details-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
    >
      <div
        aria-hidden="true"
        onClick={onClose}
        className="fixed inset-0 bg-[#0F172A]/50 backdrop-blur-[1px]"
      />

      <div className="relative z-10 w-full max-w-2xl overflow-hidden rounded-[12px] border border-[#E2E8F0] bg-[#FFFFFF] shadow-xl">
        {/* Header */}
        <div className="flex items-start justify-between border-b border-[#E2E8F0] px-6 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#EFF6FF] text-[#1D4ED8]">
              <Landmark className="h-4.5 w-4.5" />
            </div>
            <div>
              <h2
                id="lender-details-title"
                className="text-[16px] font-semibold text-[#0F172A]"
              >
                Lender Details
              </h2>
              <p className="text-xs text-[#64748B]">
                View complete lending partner information.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="cursor-pointer rounded-lg p-1.5 text-[#64748B] hover:bg-[#F1F5F9] hover:text-[#0F172A]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Body */}
        <div className="space-y-5 p-6">
          {/* Lender Information Card */}
          <div className="rounded-[10px] border border-[#E2E8F0] bg-[#FFFFFF] p-4">
            <div className="flex items-center justify-between border-b border-[#E2E8F0] pb-3">
              <div className="flex items-center gap-2 text-[13px] font-semibold text-[#0F172A]">
                <Landmark className="h-4 w-4 text-[#1D4ED8]" />
                <span>Lender Information</span>
              </div>
              <StatusBadge status={lender?.status} />
            </div>

            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div>
                <p className="text-[11px] font-medium text-[#64748B]">
                  Lender Name
                </p>
                <p className="mt-0.5 text-[13px] font-semibold text-[#0F172A]">
                  {lender?.lenderName}
                </p>
              </div>
              <div>
                <p className="text-[11px] font-medium text-[#64748B]">
                  Lender ID
                </p>
                <p className="mt-0.5 font-mono text-[13px] font-medium text-[#1D4ED8]">
                  {lender?.lenderId}
                </p>
              </div>
              <div>
                <p className="text-[11px] font-medium text-[#64748B]">
                  Lender Code
                </p>
                <p className="mt-0.5 font-mono text-[13px] font-semibold text-[#0F172A]">
                  {lender?.lenderCode}
                </p>
              </div>

              <div>
                <p className="text-[11px] font-medium text-[#64748B]">Email</p>
                <p className="mt-0.5 truncate text-[13px] text-[#0F172A]">
                  {lender?.email || '—'}
                </p>
              </div>
              <div>
                <p className="text-[11px] font-medium text-[#64748B]">Phone</p>
                <p className="mt-0.5 text-[13px] text-[#0F172A] tabular-nums">
                  {lender?.phone || '—'}
                </p>
              </div>
              <div>
                <p className="text-[11px] font-medium text-[#64748B]">Status</p>
                <p
                  className={`mt-0.5 text-[13px] font-semibold ${
                    lender?.status === 'Active'
                      ? 'text-[#15803D]'
                      : 'text-[#DC2626]'
                  }`}
                >
                  {lender?.status}
                </p>
              </div>
            </div>
          </div>

          {/* 5 Order Metric Summary Cards */}
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
            {metrics.map((metric) => (
              <div
                key={metric.label}
                className={`rounded-[10px] border p-3.5 ${metric.cardClass}`}
              >
                <p className={`text-[11px] font-medium leading-tight ${metric.labelClass}`}>
                  {metric.label}
                </p>
                <p
                  className={`mt-2 text-[19px] font-bold tracking-tight tabular-nums ${metric.valueClass}`}
                >
                  {metric.value}
                </p>
              </div>
            ))}
          </div>
        </div>

        <div className="flex justify-end border-t border-[#E2E8F0] bg-[#F8FAFC] px-6 py-3.5">
          <Button variant="secondary" onClick={onClose}>
            Close
          </Button>
        </div>
      </div>
    </div>
  );
}
