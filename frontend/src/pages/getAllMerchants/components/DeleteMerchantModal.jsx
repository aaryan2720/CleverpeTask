import { useEffect } from 'react';
import { AlertCircle, RotateCcw, Trash2 } from 'lucide-react';
import Button from '../../../components/Button';

export default function DeleteMerchantModal({
  merchant,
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
      aria-labelledby="delete-merchant-title"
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
            <h2 id="delete-merchant-title" className="text-[16px] font-semibold text-[#0F172A]">
              Delete Merchant?
            </h2>
            <p className="mt-1 text-[13px] leading-relaxed text-[#64748B]">
              Are you sure you want to delete this merchant? This action cannot be undone.
            </p>
          </div>
        </div>

        {/* Merchant Summary Box */}
        <div className="mt-5 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-4">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-semibold tracking-[0.04em] text-[#64748B] uppercase">
              Merchant
            </span>
            <span className="rounded border border-[#E2E8F0] bg-[#FFFFFF] px-2 py-0.5 font-mono text-[11px] font-medium text-[#334155]">
              {merchant?.merchantId}
            </span>
          </div>
          <p className="mt-1.5 text-[14px] font-semibold text-[#0F172A]">{merchant?.businessName}</p>
        </div>

        {/* Deletion Failed Error Banner */}
        {deleteError && (
          <div
            role="alert"
            className="mt-4 flex items-start justify-between gap-3 rounded-lg border border-[#FECACA] bg-[#FEF2F2] p-3"
          >
            <div className="flex items-start gap-2">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#DC2626]" />
              <div>
                <p className="text-xs font-semibold text-[#991B1B]">Deletion Failed</p>
                <p className="text-xs text-[#B91C1C]">{deleteError}</p>
              </div>
            </div>
            <Button
              size="sm"
              variant="secondary"
              disabled={isDeleting}
              onClick={onConfirm}
              leftIcon={<RotateCcw className="h-3 w-3" />}
              className="shrink-0 border-[#FCA5A5] text-[#991B1B] hover:bg-[#FEE2E2]"
            >
              Retry Delete
            </Button>
          </div>
        )}

        {/* Footer Actions */}
        <div className="mt-6 flex items-center justify-end gap-3">
          <Button variant="secondary" disabled={isDeleting} onClick={onClose}>
            Cancel
          </Button>
          <Button
            variant="danger"
            loading={isDeleting}
            onClick={onConfirm}
            leftIcon={<Trash2 className="h-4 w-4" />}
          >
            {deleteError ? 'Retry Delete' : 'Delete Merchant'}
          </Button>
        </div>
      </div>
    </div>
  );
}
