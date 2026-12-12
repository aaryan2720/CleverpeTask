import { User, X } from 'lucide-react';
import Button from '../../../components/Button';

export default function CustomerDetailsModal({ customer, onClose }) {
  if (!customer) return null;

  const isActive = (customer.status || 'Active') === 'Active';
  const totalOrders = customer.totalOrders ?? 14;
  const completedOrders = customer.completedOrders ?? 11;
  const pendingOrders = customer.pendingOrders ?? 2;
  const totalOrderValue = customer.totalOrderValue ?? 284500;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4 backdrop-blur-[1px]">
      <div className="w-full max-w-lg overflow-hidden rounded-2xl border border-[#E2E8F0] bg-white shadow-2xl">
        {/* Header */}
        <div className="flex items-start justify-between border-b border-[#E2E8F0] px-5 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#DBEAFE] bg-[#EFF6FF] text-[#1D4ED8]">
              <User className="h-4 w-4" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-[16px] font-bold text-[#0F172A]">Customer Details</h2>
                <span className="rounded-md bg-[#EFF6FF] px-2 py-0.5 font-mono text-xs font-semibold text-[#1D4ED8]">
                  {customer.customerId}
                </span>
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                    isActive ? 'bg-[#DCFCE7] text-[#15803D]' : 'bg-[#F1F5F9] text-[#475569]'
                  }`}
                >
                  <span className={`h-1.5 w-1.5 rounded-full ${isActive ? 'bg-[#15803D]' : 'bg-[#64748B]'}`} />
                  {customer.status || 'Active'}
                </span>
              </div>
              <p className="mt-0.5 text-xs text-[#64748B]">View complete customer information.</p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="cursor-pointer rounded-lg p-1 text-[#64748B] hover:bg-[#F1F5F9] hover:text-[#0F172A]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Body */}
        <div className="space-y-4 p-5">
          {/* Personal Information Card */}
          <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC]/60 p-4">
            <div className="mb-3 flex items-center gap-2 text-xs font-bold text-[#0F172A]">
              <User className="h-3.5 w-3.5 text-[#1D4ED8]" />
              <span>Personal Information</span>
            </div>

            <div className="grid grid-cols-1 gap-3 text-xs sm:grid-cols-2">
              <div>
                <p className="text-[11px] text-[#64748B]">Full Name</p>
                <p className="mt-0.5 font-semibold text-[#0F172A]">{customer.fullName}</p>
              </div>
              <div>
                <p className="text-[11px] text-[#64748B]">Customer ID</p>
                <p className="mt-0.5 font-mono font-semibold text-[#1D4ED8]">{customer.customerId}</p>
              </div>
              <div>
                <p className="text-[11px] text-[#64748B]">Email Address</p>
                <p className="mt-0.5 break-all font-semibold text-[#0F172A]">{customer.email}</p>
              </div>
              <div>
                <p className="text-[11px] text-[#64748B]">Phone Number</p>
                <p className="mt-0.5 font-semibold text-[#0F172A]">{customer.phone}</p>
              </div>
              <div>
                <p className="text-[11px] text-[#64748B]">City</p>
                <p className="mt-0.5 font-semibold text-[#0F172A]">{customer.city}</p>
              </div>
              <div>
                <p className="text-[11px] text-[#64748B]">Full Address</p>
                <p className="mt-0.5 font-semibold text-[#0F172A]">
                  {customer.address || `Flat 402, Emerald Towers, ${customer.city}`}
                </p>
              </div>
            </div>
          </div>

          {/* 4 Order Summary Cards */}
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
            <div className="rounded-xl border border-[#E2E8F0] bg-white p-3">
              <p className="text-[11px] font-medium text-[#64748B]">Total Orders</p>
              <p className="mt-1 text-lg font-bold text-[#0F172A]">{totalOrders}</p>
            </div>
            <div className="rounded-xl border border-[#BBF7D0] bg-[#F0FDF4]/60 p-3">
              <p className="text-[11px] font-medium text-[#15803D]">Completed</p>
              <p className="mt-1 text-lg font-bold text-[#15803D]">{completedOrders}</p>
            </div>
            <div className="rounded-xl border border-[#FDE68A] bg-[#FFFBEB]/60 p-3">
              <p className="text-[11px] font-medium text-[#B45309]">Pending</p>
              <p className="mt-1 text-lg font-bold text-[#B45309]">{pendingOrders}</p>
            </div>
            <div className="rounded-xl border border-[#E2E8F0] bg-white p-3">
              <p className="text-[11px] font-medium text-[#64748B]">Total Value</p>
              <p className="mt-1 text-lg font-bold text-[#0F172A]">
                ₹{Number(totalOrderValue).toLocaleString('en-IN')}
              </p>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex justify-end border-t border-[#E2E8F0] px-5 py-3">
          <Button variant="secondary" onClick={onClose}>
            Close
          </Button>
        </div>
      </div>
    </div>
  );
}
