import { useEffect } from 'react';
import { AlertCircle, AlertTriangle, RotateCcw, X } from 'lucide-react';
import Button from './Button';
import StatusBadge from './StatusBadge';

export default function DeleteOrderModal({
  open,
  order,
  orderId,
  error = null,
  isDeleting = false,
  onCancel,
  onConfirm,
  onRetry,
}) {
  useEffect(() => {
    if (!open) return undefined;
    const handleEsc = (e) => {
      if (e.key === 'Escape' && !isDeleting) onCancel?.();
    };
    document.addEventListener('keydown', handleEsc);
    return () => document.removeEventListener('keydown', handleEsc);
  }, [open, isDeleting, onCancel]);

  if (!open) return null;

  const displayId = order?.orderId || orderId || '';
  const formattedId = displayId ? `#${String(displayId).replace(/^#/, '')}` : '—';
  const formattedAmount =
    order?.orderAmount !== undefined
      ? `₹${Number(order.orderAmount).toLocaleString('en-IN')}`
      : '—';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="delete-order-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-[1px]"
    >
      <div className="w-full max-w-[440px] rounded-[12px] border border-[#e2e8f0] bg-white p-6 shadow-xl">
        {/* Header */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#FEE2E2] text-[#DC2626]">
              <AlertTriangle className="h-5 w-5" />
            </div>
            <div>
              <h3 id="delete-order-title" className="text-[16px] font-semibold text-[#0f172a]">
                Delete Order?
              </h3>
              <p className="mt-1 text-[13px] leading-[18px] text-[#64748b]">
                Are you sure you want to delete this order? This action cannot be undone.
              </p>
            </div>
          </div>
          <button
            type="button"
            disabled={isDeleting}
            onClick={onCancel}
            aria-label="Close modal"
            className="cursor-pointer rounded-lg p-1 text-[#64748b] hover:bg-[#f1f5f9] hover:text-[#0f172a]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* 2-Column Summary Box */}
        <div className="mt-5 grid grid-cols-2 gap-x-4 gap-y-3 rounded-[10px] border border-[#e2e8f0] bg-[#f8fafc] p-4">
          <div>
            <p className="text-[11px] font-medium text-[#64748b]">Order ID</p>
            <p className="mt-0.5 font-mono text-[13px] font-semibold text-[#1d4ed8]">
              {formattedId}
            </p>
          </div>
          <div>
            <p className="text-[11px] font-medium text-[#64748b]">Order Status</p>
            <div className="mt-0.5">
              <StatusBadge status={order?.orderStatus || 'Pending'} />
            </div>
          </div>
          <div>
            <p className="text-[11px] font-medium text-[#64748b]">Customer Name</p>
            <p className="mt-0.5 text-[13px] font-semibold text-[#0f172a]">
              {order?.customerName || '—'}
            </p>
          </div>
          <div>
            <p className="text-[11px] font-medium text-[#64748b]">Merchant Name</p>
            <p className="mt-0.5 text-[13px] font-semibold text-[#0f172a]">
              {order?.merchantName || '—'}
            </p>
          </div>
          <div className="col-span-2">
            <p className="text-[11px] font-medium text-[#64748b]">Order Amount</p>
            <p className="mt-0.5 text-[15px] font-bold text-[#0f172a] tabular-nums">
              {formattedAmount}
            </p>
          </div>
        </div>

        {/* Optional Deletion Failed Alert Banner */}
        {error && (
          <div
            role="alert"
            className="mt-4 flex items-start gap-2.5 rounded-lg border border-[#FECACA] bg-[#FEF2F2] p-3"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#DC2626]" />
            <div>
              <p className="text-xs font-semibold text-[#DC2626]">Deletion Failed</p>
              <p className="mt-0.5 text-xs leading-relaxed text-[#B91C1C]">
                {error}
              </p>
            </div>
          </div>
        )}

        {/* Footer Buttons */}
        <div className="mt-6 flex items-center justify-end gap-2.5">
          <Button variant="secondary" disabled={isDeleting} onClick={onCancel}>
            Cancel
          </Button>
          {error ? (
            <Button
              variant="danger"
              loading={isDeleting}
              leftIcon={<RotateCcw className="h-3.5 w-3.5" />}
              onClick={onRetry || onConfirm}
            >
              Retry Delete
            </Button>
          ) : (
            <Button variant="danger" loading={isDeleting} onClick={onConfirm}>
              Delete Order
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
