import { useParams, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { ArrowLeft, Mail, Phone, MapPin, Calendar, CreditCard, ShoppingBag } from 'lucide-react';
import { getCustomerById } from '../getAllCustomers/service/customerService';

export default function GetCustomerById() {
  const { id } = useParams();
  const navigate = useNavigate();

  const { data: customer, isLoading } = useQuery({
    queryKey: ['customer', id],
    queryFn: () => getCustomerById(id),
    enabled: Boolean(id),
  });

  if (isLoading) {
    return <div className="p-8 text-sm text-[#64748B]">Loading customer details...</div>;
  }

  if (!customer) {
    return (
      <div className="rounded-xl border border-[#E2E8F0] bg-white p-8 text-center">
        <p className="text-sm font-semibold text-[#0F172A]">Customer not found</p>
        <button
          type="button"
          onClick={() => navigate('/customers')}
          className="mt-3 text-xs font-semibold text-[#2563EB] hover:underline cursor-pointer"
        >
          Back to Customers
        </button>
      </div>
    );
  }

  const creditLimit = customer.creditLimit || 100000;
  const usedCredit = (customer.orderHistory || []).reduce((s, o) => s + (o.orderAmount ?? o.amount ?? 0), 0);
  const availableCredit = Math.max(0, creditLimit - usedCredit);

  return (
    <div className="space-y-6">
      <button
        type="button"
        onClick={() => navigate('/customers')}
        className="inline-flex items-center gap-2 text-xs font-semibold text-[#475569] hover:text-[#0F172A] cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4" /> Back to Customers
      </button>

      {/* Customer Profile & Credit Summary */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 rounded-xl border border-[#E2E8F0] bg-white p-6 shadow-xs">
          <div className="flex items-center justify-between pb-4 border-b border-[#F1F5F9]">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-full bg-blue-50 text-[#2563EB] font-bold flex items-center justify-center">
                {customer.fullName?.slice(0, 2).toUpperCase()}
              </div>
              <div>
                <h1 className="text-xl font-bold text-[#0F172A]">{customer.fullName}</h1>
                <p className="text-xs text-[#64748B]">
                  {customer.totalOrders ?? 0} total orders
                </p>
              </div>
            </div>
            <span className="px-3 py-1 rounded-full text-xs font-semibold bg-[#DCFCE7] text-[#15803D]">
              {customer.status || 'Active'}
            </span>
          </div>

          <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs text-[#475569]">
            <p className="flex items-center gap-2"><Mail className="w-4 h-4 text-[#94A3B8]" /> {customer.email}</p>
            <p className="flex items-center gap-2"><Phone className="w-4 h-4 text-[#94A3B8]" /> {customer.phone}</p>
            <p className="flex items-center gap-2"><MapPin className="w-4 h-4 text-[#94A3B8]" /> {customer.address || customer.city}</p>
            <p className="flex items-center gap-2"><Calendar className="w-4 h-4 text-[#94A3B8]" /> Joined {customer.registrationDate}</p>
          </div>
        </div>

        {/* BNPL Credit Limit Card */}
        <div className="rounded-xl border border-[#E2E8F0] bg-white p-6 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold text-[#64748B]">
              <CreditCard className="w-4 h-4 text-[#2563EB]" /> teamB Credit Limit
            </div>
            <p className="mt-2 text-2xl font-bold text-[#0F172A]">
              ₹{availableCredit.toLocaleString('en-IN')}
            </p>
            <p className="text-[11px] text-[#64748B]">
              Available of ₹{creditLimit.toLocaleString('en-IN')} approved limit
            </p>
          </div>
          <div className="mt-4 h-2 w-full bg-[#F1F5F9] rounded-full overflow-hidden">
            <div
              className="h-full bg-[#2563EB] rounded-full"
              style={{ width: `${Math.min(100, Math.round((availableCredit / creditLimit) * 100))}%` }}
            />
          </div>
        </div>
      </div>

      {/* Customer Order History Table */}
      <div className="rounded-xl border border-[#E2E8F0] bg-white shadow-xs overflow-hidden">
        <div className="p-5 border-b border-[#E2E8F0] flex items-center gap-2">
          <ShoppingBag className="w-4 h-4 text-[#2563EB]" />
          <h2 className="text-base font-bold text-[#0F172A]">Order History</h2>
        </div>

        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className="bg-[#F8FAFC] border-b border-[#E2E8F0] text-[11px] font-semibold text-[#64748B]">
              <th className="py-3 px-5">Order ID</th>
              <th className="py-3 px-5">Merchant</th>
              <th className="py-3 px-5">Date</th>
              <th className="py-3 px-5">EMI Plan</th>
              <th className="py-3 px-5 text-right">Amount</th>
              <th className="py-3 px-5">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#F1F5F9]">
            {(customer.orderHistory || []).length === 0 ? (
              <tr>
                <td colSpan="6" className="py-8 text-center text-[#64748B]">
                  No orders recorded for this customer yet.
                </td>
              </tr>
            ) : (
              customer.orderHistory.map((order) => (
                <tr key={order.orderId} className="hover:bg-[#F8FAFC]">
                  <td className="py-3 px-5 font-semibold text-[#2563EB]">{order.orderId}</td>
                  <td className="py-3 px-5 font-medium text-[#0F172A]">{order.merchantName || order.merchant || '—'}</td>
                  <td className="py-3 px-5 text-[#64748B]">{order.orderDate || order.date || '—'}</td>
                  <td className="py-3 px-5 text-[#475569]">{order.financingScheme || order.emiPlan || 'Standard EMI'}</td>
                  <td className="py-3 px-5 text-right font-semibold text-[#0F172A]">
                    ₹{Number(order.orderAmount ?? order.amount ?? 0).toLocaleString('en-IN')}
                  </td>
                  <td className="py-3 px-5 font-semibold text-[#15803D]">{order.orderStatus || order.status}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
