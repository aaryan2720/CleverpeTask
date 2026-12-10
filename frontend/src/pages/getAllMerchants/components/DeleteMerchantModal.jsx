import { useEffect } from 'react';
import { AlertTriangle, Loader2, X } from 'lucide-react';

export default function DeleteMerchantModal({
  merchant,
  isDeleting,
  onClose,
  onConfirm,
}) {
  useEffect(() => {
    const handleEscape = (e) => {
      if (e.key === 'Escape' && !isDeleting) {
        onClose();
      }
    };
    document.addEventListener('keydown', handleEscape);
    return () => document.removeEventListener('keydown', handleEscape);
  }, [isDeleting, onClose]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="delete-merchant-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
    >
      <div
        aria-hidden="true"
        onClick={() => !isDeleting && onClose()}
        className="fixed inset-0 bg-[#0F172A]/50 backdrop-blur-[1px]"
      />

      <div className="relative z-10 w-full max-w-md overflow-hidden rounded-[12px] border border-[#E2E8F0] bg-[#FFFFFF] shadow-xl">
        <div className="flex items-start justify-between px-6 pt-6">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#FEE2E2] text-[#B91C1C]">
            <AlertTriangle className="h-5 w-5" />
          </div>
          <button
            type="button"
            disabled={isDeleting}
            onClick={onClose}
            aria-label="Close confirmation"
            className="rounded-lg p-1.5 text-[#64748B] transition duration-150 ease-out hover:bg-[#F1F5F9] hover:text-[#0F172A] disabled:opacity-50"
          >
            <X className="h-4.5 w-4.5" />
          </button>
        </div>

        <div className="px-6 pt-4 pb-6">
          <h2
            id="delete-merchant-title"
            className="text-[16px] font-semibold text-[#0F172A]"
          >
            Are you sure you want to delete this merchant?
          </h2>
          <p className="mt-2 text-[13px] leading-relaxed text-[#475569]">
            This will remove{' '}
            <span className="font-semibold text-[#0F172A]">
              {merchant?.businessName}
            </span>{' '}
            (<span className="font-mono text-xs">{merchant?.merchantId}</span>)
            from your active merchant directory. This action cannot be undone.
          </p>

          <div className="mt-6 flex items-center justify-end gap-3">
            <button
              type="button"
              disabled={isDeleting}
              onClick={onClose}
              className="cursor-pointer rounded-lg border border-[#E2E8F0] bg-[#FFFFFF] px-4 py-2 text-[13px] font-medium text-[#334155] transition duration-150 ease-out hover:bg-[#F8FAFC] disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={isDeleting}
              onClick={onConfirm}
              className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-[#B91C1C] px-4 py-2 text-[13px] font-semibold text-white transition duration-150 ease-out hover:bg-[#991B1B] disabled:cursor-not-allowed disabled:opacity-70"
            >
              {isDeleting && <Loader2 className="h-4 w-4 animate-spin" />}
              <span>Delete Merchant</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
