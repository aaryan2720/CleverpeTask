import { ShoppingBag, User, X } from 'lucide-react';

const STATUS_PILL = {
  Completed: 'bg-[#DCFCE7] text-[#15803D] dot-[#15803D]',
  Processing: 'bg-[#EFF6FF] text-[#1D4ED8] dot-[#1D4ED8]',
  Pending: 'bg-[#FEF3C7] text-[#B45309] dot-[#B45309]',
  Cancelled: 'bg-[#FEE2E2] text-[#B91C1C] dot-[#B91C1C]',
};

const DEFAULT_RECENT_ORDERS = [
  { orderId: '#CP-89421', merchantName: 'Croma Electronics', product: 'Sony Bravia 55" 4K TV', orderDate: 'Dec 08, 2026', amount: 42990, status: 'Completed' },
  { orderId: '#CP-89415', merchantName: 'Ather Energy', product: 'Ather 450X Pro Pack', orderDate: 'Dec 04, 2026', amount: 31200, status: 'Processing' },
  { orderId: '#CP-89409', merchantName: 'Urban Ladder', product: 'Apollo Ergonomic Chair', orderDate: 'Nov 27, 2026', amount: 18450, status: 'Pending' },
  { orderId: '#CP-89398', merchantName: 'Lenskart India', product: 'John Jacobs Titanium Frame', orderDate: 'Nov 19, 2026', amount: 6800, status: 'Cancelled' },
];

export default function CustomerDetailsModal({ customer, onClose }) {
  if (!customer) return null;

  const isActive = (customer.status || 'Active') === 'Active';
  const totalOrders = customer.totalOrders ?? 14;
  const completedOrders = customer.completedOrders ?? 11;
  const pendingOrders = customer.pendingOrders ?? 2;
  const totalOrderValue = customer.totalOrderValue ?? 284500;
  const recentOrders = customer.orderHistory?.length ? customer.orderHistory : DEFAULT_RECENT_ORDERS;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4 backdrop-blur-[1px]">
      <div className="w-full max-w-[720px] max-h-[90vh] overflow-y-auto rounded-2xl border border-[#E2E8F0] bg-white shadow-2xl">
        {/* Modal Header */}
        <div className="flex items-start justify-between border-b border-[#E2E8F0] px-6 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#DBEAFE] bg-[#EFF6FF] text-[#1D4ED8]">
              <User className="h-5 w-5" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-[17px] font-bold text-[#0F172A]">Customer Details</h2>
                <span className="rounded-md bg-[#EFF6FF] px-2 py-0.5 font-mono text-xs font-semibold text-[#1D4ED8]">
                  {customer.customerId}
                </span>
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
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
            className="rounded-lg p-1.5 text-[#64748B] hover:bg-[#F1F5F9] hover:text-[#0F172A] cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Body */}
        <div className="space-y-4 p-6">
          {/* Personal Information Card */}
          <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC]/60 p-4">
            <div className="mb-3 flex items-center gap-2 text-xs font-bold text-[#0F172A]">
              <User className="h-4 w-4 text-[#1D4ED8]" />
              <span>Personal Information</span>
            </div>

            <div className="grid grid-cols-1 gap-y-3 gap-x-6 text-xs sm:grid-cols-2">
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
                <p className="mt-0.5 font-semibold text-[#0F172A]">{customer.email}</p>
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
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="rounded-xl border border-[#E2E8F0] bg-white p-3.5">
              <p className="text-[11px] font-medium text-[#64748B]">Total Orders</p>
              <p className="mt-1 text-xl font-bold text-[#0F172A]">{totalOrders}</p>
            </div>
            <div className="rounded-xl border border-[#BBF7D0] bg-[#F0FDF4]/60 p-3.5">
              <p className="text-[11px] font-medium text-[#15803D]">Completed Orders</p>
              <p className="mt-1 text-xl font-bold text-[#15803D]">{completedOrders}</p>
            </div>
            <div className="rounded-xl border border-[#FDE68A] bg-[#FFFBEB]/60 p-3.5">
              <p className="text-[11px] font-medium text-[#B45309]">Pending Orders</p>
              <p className="mt-1 text-xl font-bold text-[#B45309]">{pendingOrders}</p>
            </div>
            <div className="rounded-xl border border-[#E2E8F0] bg-white p-3.5">
              <p className="text-[11px] font-medium text-[#64748B]">Total Order Value</p>
              <p className="mt-1 text-xl font-bold text-[#0F172A]">
                ₹{Number(totalOrderValue).toLocaleString('en-IN')}
              </p>
            </div>
          </div>

          {/* Recent Orders Table */}
          <div className="overflow-hidden rounded-xl border border-[#E2E8F0]">
            <div className="flex items-center justify-between border-b border-[#E2E8F0] bg-white px-4 py-3">
              <div className="flex items-center gap-2 text-xs font-bold text-[#0F172A]">
                <ShoppingBag className="h-4 w-4 text-[#1D4ED8]" />
                <span>Recent Orders</span>
              </div>
              <span className="text-[11px] text-[#64748B]">
                Latest {recentOrders.length} orders for {customer.fullName}
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-xs">
                <thead>
                  <tr className="border-b border-[#E2E8F0] bg-[#F8FAFC] text-[10px] font-semibold uppercase tracking-wider text-[#64748B]">
                    <th className="px-4 py-2.5">Order ID</th>
                    <th className="px-4 py-2.5">Merchant Name</th>
                    <th className="px-4 py-2.5">Product</th>
                    <th className="px-4 py-2.5">Order Date</th>
                    <th className="px-4 py-2.5 text-right">Order Amount</th>
                    <th className="px-4 py-2.5">Order Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F1F5F9]">
                  {recentOrders.map((ord) => {
                    const pillClasses = STATUS_PILL[ord.status] || 'bg-slate-100 text-slate-700 dot-slate-500';
                    const [bgText, dotColor] = pillClasses.split(' dot-');
                    return (
                      <tr key={ord.orderId} className="hover:bg-[#F8FAFC]">
                        <td className="px-4 py-2.5 font-mono font-semibold text-[#1D4ED8]">{ord.orderId}</td>
                        <td className="px-4 py-2.5 font-semibold text-[#0F172A]">{ord.merchantName || ord.merchant}</td>
                        <td className="px-4 py-2.5 text-[#475569]">{ord.product || 'Consumer Electronics'}</td>
                        <td className="px-4 py-2.5 text-[#64748B]">{ord.orderDate || ord.date}</td>
                        <td className="px-4 py-2.5 text-right font-semibold text-[#0F172A]">
                          ₹{Number(ord.amount || 0).toLocaleString('en-IN')}
                        </td>
                        <td className="px-4 py-2.5">
                          <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${bgText}`}>
                            <span className={`h-1.5 w-1.5 rounded-full bg-${dotColor}`} />
                            {ord.status}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex justify-end border-t border-[#E2E8F0] px-6 py-3.5">
          <button
            type="button"
            onClick={onClose}
            className="cursor-pointer rounded-lg border border-[#CBD5E1] bg-white px-5 py-2 text-xs font-semibold text-[#0F172A] hover:bg-[#F8FAFC]"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
