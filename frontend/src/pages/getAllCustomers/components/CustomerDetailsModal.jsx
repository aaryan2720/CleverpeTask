import { useEffect } from 'react';
import { Calendar, CreditCard, Mail, MapPin, Phone, ShoppingBag, X } from 'lucide-react';
import { formatINR } from '../../../utils/currencyUtils';
import { formatDisplayDate } from '../../../utils/dateUtils';

const STATUS_PILLS = {
  Completed: 'bg-[#DCFCE7] text-[#166534]',
  Processing: 'bg-[#DBEAFE] text-[#1E40AF]',
  Pending: 'bg-[#FEF3C7] text-[#92400E]',
  Cancelled: 'bg-[#FEE2E2] text-[#991B1B]',
};

export default function CustomerDetailsModal({ customer, onClose }) {
  useEffect(() => {
    const handleEscape = (e) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleEscape);
    return () => document.removeEventListener('keydown', handleEscape);
  }, [onClose]);

  const approved = customer?.creditLimit?.approved ?? 100000;
  const available = customer?.creditLimit?.available ?? approved;
  const used = Math.max(0, approved - available);
  const usedPct = approved > 0 ? Math.min(100, Math.round((used / approved) * 100)) : 0;
  const orders = customer?.orderHistory || [];
  const isActive = customer?.status === 'Active';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="customer-details-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
    >
      <div
        aria-hidden="true"
        onClick={onClose}
        className="fixed inset-0 bg-[#0F172A]/50 backdrop-blur-[1px]"
      />

      <div className="relative z-10 max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-[12px] border border-[#E2E8F0] bg-[#FFFFFF] shadow-xl">
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-[#E2E8F0] px-6 py-4">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2
                id="customer-details-title"
                className="text-[17px] font-bold text-[#0F172A]"
              >
                {customer?.fullName}
              </h2>
              <span
                className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium ${
                  isActive
                    ? 'bg-[#DCFCE7] text-[#166534]'
                    : 'bg-[#F1F5F9] text-[#475569]'
                }`}
              >
                {customer?.status}
              </span>
            </div>
            <p className="mt-0.5 font-mono text-xs font-medium text-[#1D4ED8]">
              {customer?.customerId}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close details"
            className="rounded-lg p-1.5 text-[#64748B] hover:bg-[#F1F5F9] hover:text-[#0F172A]"
          >
            <X className="h-4.5 w-4.5" />
          </button>
        </div>

        <div className="space-y-5 p-6">
          {/* Contact & Profile */}
          <div className="grid grid-cols-1 gap-3 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-4 sm:grid-cols-2">
            <div className="flex items-center gap-2 text-xs text-[#334155]">
              <Mail className="h-3.5 w-3.5 text-[#64748B]" />
              <span className="truncate">{customer?.email}</span>
            </div>
            <div className="flex items-center gap-2 text-xs text-[#334155] tabular-nums">
              <Phone className="h-3.5 w-3.5 text-[#64748B]" />
              <span>{customer?.phone}</span>
            </div>
            <div className="flex items-center gap-2 text-xs text-[#334155] tabular-nums">
              <Calendar className="h-3.5 w-3.5 text-[#64748B]" />
              <span>Joined {formatDisplayDate(customer?.registrationDate)}</span>
            </div>
            <div className="flex items-start gap-2 text-xs text-[#334155] sm:col-span-2">
              <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#64748B]" />
              <span>
                {customer?.address} ({customer?.city})
              </span>
            </div>
          </div>

          {/* Credit Limit Bar */}
          <div className="rounded-lg border border-[#E2E8F0] p-4">
            <div className="flex items-center justify-between gap-2">
              <span className="flex items-center gap-1.5 text-xs font-semibold text-[#0F172A]">
                <CreditCard className="h-4 w-4 text-[#1D4ED8]" />
                <span>Credit Limit Utilization</span>
              </span>
              <span className="text-xs font-medium text-[#64748B] tabular-nums">
                {usedPct}% utilized
              </span>
            </div>
            <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-[#F1F5F9]">
              <div
                className="h-full rounded-full bg-[#1D4ED8]"
                style={{ width: `${usedPct}%` }}
              />
            </div>
            <div className="mt-3 flex flex-wrap justify-between gap-2 text-xs tabular-nums">
              <span className="text-[#475569]">
                Approved:{' '}
                <strong className="text-[#0F172A]">{formatINR(approved)}</strong>
              </span>
              <span className="text-[#475569]">
                Available:{' '}
                <strong className="text-[#15803D]">{formatINR(available)}</strong>
              </span>
            </div>
          </div>

          {/* Order History */}
          <div>
            <div className="mb-2.5 flex items-center justify-between">
              <h3 className="flex items-center gap-1.5 text-xs font-semibold tracking-wider text-[#475569] uppercase">
                <ShoppingBag className="h-3.5 w-3.5 text-[#1D4ED8]" />
                <span>Order History ({customer?.totalOrders ?? orders.length})</span>
              </h3>
            </div>

            {orders.length === 0 ? (
              <div className="rounded-lg border border-dashed border-[#E2E8F0] py-6 text-center text-xs text-[#64748B]">
                No orders recorded yet for this customer.
              </div>
            ) : (
              <div className="divide-y divide-[#E2E8F0] rounded-lg border border-[#E2E8F0]">
                {orders.map((order) => (
                  <div
                    key={order.orderId}
                    className="flex items-center justify-between gap-3 px-4 py-3 text-xs"
                  >
                    <div>
                      <p className="font-mono font-semibold text-[#1D4ED8]">
                        {order.orderId}
                      </p>
                      <p className="mt-0.5 text-[#475569]">
                        {order.merchant} · {order.date}
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="font-semibold text-[#0F172A] tabular-nums">
                        {formatINR(order.amount)}
                      </span>
                      <span
                        className={`rounded-full px-2 py-0.5 text-[11px] font-medium ${
                          STATUS_PILLS[order.status] || 'bg-[#F1F5F9] text-[#475569]'
                        }`}
                      >
                        {order.status}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="flex justify-end border-t border-[#E2E8F0] bg-[#F8FAFC] px-6 py-3">
          <button
            type="button"
            onClick={onClose}
            className="cursor-pointer rounded-lg border border-[#E2E8F0] bg-[#FFFFFF] px-4 py-1.5 text-xs font-medium text-[#334155] hover:bg-[#F1F5F9]"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
