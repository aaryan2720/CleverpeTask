import { useEffect } from 'react';
import { AlertCircle, Loader2, RotateCcw, Trash2 } from 'lucide-react';

export default function DeleteCustomerModal({
  customer,
  isDeleting = false,
  deleteError = null,
  onClose,
  onConfirm,
}) {
  useEffect(() => {
    const handleEscape = (e) => {
      if (e.key === 'Escape' && !isDeleting) onClose();
    };
    document.addEventListener('keydown', handleEscape);
    return () => document.removeEventListener('keydown', handleEscape);
  }, [isDeleting, onClose]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="delete-customer-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
    >
      <div
        aria-hidden="true"
        onClick={() => !isDeleting && onClose()}
        className="fixed inset-0 bg-[#0F172A]/50 backdrop-blur-[1px]"
      />

      <div className="relative z-10 w-full max-w-md overflow-hidden rounded-[12px] border border-[#E2E8F0] bg-[#FFFFFF] p-6 shadow-xl">
        {/* Header */}
        <div className="flex items-start gap-3.5">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#FEE2E2] text-[#DC2626]">
            <Trash2 className="h-5 w-5" />
          </div>
          <div>
            <h2
              id="delete-customer-title"
              className="text-[16px] font-semibold text-[#0F172A]"
            >
              Delete Customer?
            </h2>
            <p className="mt-1 text-[13px] leading-relaxed text-[#64748B]">
              Are you sure you want to delete this customer? This action cannot
              be undone.
            </p>
          </div>
        </div>

        {/* Customer Summary Card */}
        <div className="mt-5 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-4">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-semibold tracking-[0.04em] text-[#64748B] uppercase">
              Customer
            </span>
            <span className="rounded border border-[#E2E8F0] bg-[#FFFFFF] px-2 py-0.5 font-mono text-[11px] font-medium text-[#334155]">
              {customer?.customerId}
            </span>
          </div>
          <p className="mt-1.5 text-[14px] font-semibold text-[#0F172A]">
            {customer?.fullName}
          </p>
          <p className="mt-0.5 text-xs text-[#64748B]">{customer?.email}</p>
        </div>

        {/* API Failure Error Banner */}
        {deleteError && (
          <div
            role="alert"
            className="mt-4 flex items-start justify-between gap-3 rounded-lg border border-[#FECACA] bg-[#FEF2F2] p-3"
          >
            <div className="flex items-start gap-2">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#DC2626]" />
              <div>
                <p className="text-xs font-semibold text-[#991B1B]">
                  Deletion Failed
                </p>
                <p className="text-xs text-[#B91C1C]">
                  {deleteError}
                </p>
              </div>
            </div>
            <button
              type="button"
              disabled={isDeleting}
              onClick={onConfirm}
              className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded border border-[#FCA5A5] bg-[#FFFFFF] px-2.5 py-1 text-[11px] font-semibold text-[#991B1B] hover:bg-[#FEE2E2]"
            >
              <RotateCcw className="h-3 w-3" />
              <span>Retry Delete</span>
            </button>
          </div>
        )}

        {/* Footer Actions */}
        <div className="mt-6 flex items-center justify-end gap-2.5">
          <button
            type="button"
            disabled={isDeleting}
            onClick={onClose}
            className="cursor-pointer rounded-lg border border-[#E2E8F0] bg-[#FFFFFF] px-4 py-2 text-[13px] font-medium text-[#334155] hover:bg-[#F8FAFC] disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={isDeleting}
            onClick={onConfirm}
            className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-[#DC2626] px-4 py-2 text-[13px] font-semibold text-white hover:bg-[#B91C1C] disabled:opacity-70"
          >
            {isDeleting ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Trash2 className="h-4 w-4" />
            )}
            <span>Delete Customer</span>
          </button>
        </div>
      </div>
    </div>
  );
}
