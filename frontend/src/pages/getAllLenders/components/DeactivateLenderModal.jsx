import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { AlertTriangle, ArrowRight, ShieldAlert } from 'lucide-react';
import Button from '../../../components/Button';

export default function DeactivateLenderModal({
  lender,
  isDeactivating = false,
  error = null,
  onClose,
  onConfirm,
}) {
  const navigate = useNavigate();

  useEffect(() => {
    const handleEsc = (e) => {
      if (e.key === 'Escape' && !isDeactivating) onClose();
    };
    document.addEventListener('keydown', handleEsc);
    return () => document.removeEventListener('keydown', handleEsc);
  }, [isDeactivating, onClose]);

  const isActiveSettlementError =
    error?.code === 'ERR_LENDER_ACTIVE_SETTLEMENTS';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="deactivate-lender-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
    >
      <div
        aria-hidden="true"
        onClick={() => !isDeactivating && onClose()}
        className="fixed inset-0 bg-[#0F172A]/50 backdrop-blur-[1px]"
      />

      <div className="relative z-10 w-full max-w-md overflow-hidden rounded-[12px] border border-[#E2E8F0] bg-[#FFFFFF] p-6 shadow-xl">
        <div className="flex items-start gap-3.5">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#FEE2E2] text-[#DC2626]">
            <ShieldAlert className="h-5 w-5" />
          </div>
          <div>
            <h2
              id="deactivate-lender-title"
              className="text-[16px] font-semibold text-[#0F172A]"
            >
              {isActiveSettlementError
                ? 'Unable to Deactivate Lender'
                : 'Deactivate Lender?'}
            </h2>
            <p className="mt-1 text-[13px] leading-relaxed text-[#64748B]">
              {isActiveSettlementError
                ? 'Clear active pending settlements before deactivating this lending partner.'
                : 'Deactivating this lender will stop new financing orders from routing to them.'}
            </p>
          </div>
        </div>

        {/* Lender Summary */}
        <div className="mt-5 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-4">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-semibold tracking-[0.04em] text-[#64748B] uppercase">
              Lender
            </span>
            <span className="rounded border border-[#E2E8F0] bg-[#FFFFFF] px-2 py-0.5 font-mono text-[11px] font-medium text-[#1D4ED8]">
              {lender?.lenderId}
            </span>
          </div>
          <p className="mt-1.5 text-[14px] font-semibold text-[#0F172A]">
            {lender?.lenderName}
          </p>
          <p className="mt-0.5 font-mono text-xs text-[#64748B]">
            {lender?.lenderCode}
          </p>
        </div>

        {/* Error Card */}
        {error && (
          <div
            role="alert"
            className="mt-4 space-y-3 rounded-lg border border-[#FECACA] bg-[#FEF2F2] p-3.5"
          >
            <div className="flex items-start gap-2.5">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#DC2626]" />
              <div>
                <p className="text-xs font-semibold text-[#991B1B]">
                  {isActiveSettlementError
                    ? 'ERR_LENDER_ACTIVE_SETTLEMENTS'
                    : 'Deactivation Failed'}
                </p>
                <p className="mt-0.5 text-xs text-[#B91C1C]">
                  {error.message}
                </p>
              </div>
            </div>

            {isActiveSettlementError && (
              <Button
                variant="secondary"
                size="sm"
                rightIcon={<ArrowRight className="h-3.5 w-3.5" />}
                onClick={() => {
                  onClose();
                  navigate('/orders');
                }}
                className="w-full border-[#FCA5A5] text-[#991B1B] hover:bg-[#FEE2E2]/50"
              >
                View Active Orders
              </Button>
            )}
          </div>
        )}

        <div className="mt-6 flex items-center justify-end gap-2.5">
          <Button variant="secondary" disabled={isDeactivating} onClick={onClose}>
            Cancel
          </Button>
          {!isActiveSettlementError && (
            <Button
              variant="danger"
              loading={isDeactivating}
              onClick={onConfirm}
            >
              Deactivate Lender
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
