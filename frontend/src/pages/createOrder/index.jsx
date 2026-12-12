import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { ArrowLeft, ShoppingBag } from 'lucide-react';
import toast from 'react-hot-toast';
import { createOrder, getOrderFormOptions } from './service/createOrderService';

export default function CreateOrderPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const [form, setForm] = useState({
    customerId: '',
    merchantId: '',
    lenderId: '',
    itemId: '',
    itemName: '',
    quantity: 1,
    unitPrice: '',
    schemeName: 'Standard EMI',
    tenureMonths: 6,
    downPayment: 0,
    orderStatus: 'Pending',
    settlementStatus: 'Pending',
  });

  const { data: options, isLoading } = useQuery({
    queryKey: ['order-form-options'],
    queryFn: getOrderFormOptions,
  });

  const customers = options?.customers || [];
  const merchants = options?.merchants || [];
  const lenders = options?.lenders || [];
  const merchantItems = useMemo(() => {
    const allItems = options?.items || [];
    if (!form.merchantId) return [];
    return allItems.filter((it) => String(it.merchantId) === String(form.merchantId));
  }, [options, form.merchantId]);

  const totalAmount = useMemo(() => {
    const qty = Math.max(1, parseInt(form.quantity, 10) || 1);
    const price = Math.max(0, Number(form.unitPrice) || 0);
    return qty * price;
  }, [form.quantity, form.unitPrice]);

  const financedAmount = Math.max(0, totalAmount - (Number(form.downPayment) || 0));
  const monthlyEmi = Math.round(financedAmount / Math.max(1, parseInt(form.tenureMonths, 10) || 6));

  const mutation = useMutation({
    mutationFn: createOrder,
    onSuccess: (created) => {
      queryClient.invalidateQueries({ queryKey: ['orders'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
      queryClient.invalidateQueries({ queryKey: ['reports'] });
      queryClient.invalidateQueries({ queryKey: ['customers'] });
      queryClient.invalidateQueries({ queryKey: ['lenders'] });
      toast.success(`Order ${created?.orderId || ''} created successfully!`);
      navigate('/orders');
    },
    onError: (err) => {
      toast.error(err?.response?.data?.message || err?.message || 'Failed to create order.');
    },
  });

  const handleMerchantChange = (merchantId) => {
    setForm((prev) => ({
      ...prev,
      merchantId,
      itemId: '',
      itemName: '',
      unitPrice: '',
    }));
  };

  const handleItemSelect = (itemId) => {
    if (!itemId) {
      setForm((prev) => ({ ...prev, itemId: '', itemName: '', unitPrice: '' }));
      return;
    }
    const found = merchantItems.find((it) => String(it._id) === String(itemId));
    setForm((prev) => ({
      ...prev,
      itemId,
      itemName: found?.itemName || '',
      unitPrice: found?.priceRupees ?? '',
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.customerId || !form.merchantId || !form.lenderId) {
      toast.error('Please select customer, merchant, and lender.');
      return;
    }
    if (!form.itemName.trim() || !(Number(form.unitPrice) > 0)) {
      toast.error('Please provide a valid product name and unit price.');
      return;
    }

    mutation.mutate({
      customerId: form.customerId,
      merchantId: form.merchantId,
      lenderId: form.lenderId,
      items: [
        {
          ...(form.itemId ? { itemId: form.itemId } : {}),
          itemName: form.itemName.trim(),
          quantity: Math.max(1, parseInt(form.quantity, 10) || 1),
          unitPrice: Number(form.unitPrice),
        },
      ],
      schemeName: form.schemeName,
      tenureMonths: Math.max(1, parseInt(form.tenureMonths, 10) || 6),
      downPayment: Math.max(0, Number(form.downPayment) || 0),
      orderStatus: form.orderStatus,
      settlementStatus: form.settlementStatus,
    });
  };

  return (
    <div className="max-w-3xl mx-auto space-y-5">
      <button
        type="button"
        onClick={() => navigate('/orders')}
        className="inline-flex items-center gap-2 text-xs font-semibold text-[#475569] hover:text-[#0F172A] cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4" /> Back to Orders
      </button>

      <div className="rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-xs">
        <div className="flex items-center gap-3 pb-4 border-b border-[#F1F5F9]">
          <div className="w-10 h-10 rounded-xl bg-blue-50 text-[#1D4ED8] flex items-center justify-center">
            <ShoppingBag className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-lg font-bold text-[#0F172A]">Create New Order</h1>
            <p className="text-xs text-[#64748B]">Create a financing order with EMI and lender settlement details.</p>
          </div>
        </div>

        {isLoading ? (
          <div className="py-10 text-center text-sm text-[#64748B]">Loading customers, merchants, and lenders...</div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-5 space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#334155] mb-1.5">
                  Customer <span className="text-rose-500">*</span>
                </label>
                <select
                  value={form.customerId}
                  onChange={(e) => setForm({ ...form, customerId: e.target.value })}
                  className="w-full px-3 py-2 text-xs bg-white border border-[#CBD5E1] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]"
                >
                  <option value="">Select customer</option>
                  {customers.map((c) => (
                    <option key={c._id} value={c._id}>
                      {c.fullName} ({c.city})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#334155] mb-1.5">
                  Merchant <span className="text-rose-500">*</span>
                </label>
                <select
                  value={form.merchantId}
                  onChange={(e) => handleMerchantChange(e.target.value)}
                  className="w-full px-3 py-2 text-xs bg-white border border-[#CBD5E1] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]"
                >
                  <option value="">Select merchant</option>
                  {merchants.map((m) => (
                    <option key={m._id} value={m._id}>
                      {m.businessName} ({m.city})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#334155] mb-1.5">
                  Lender <span className="text-rose-500">*</span>
                </label>
                <select
                  value={form.lenderId}
                  onChange={(e) => setForm({ ...form, lenderId: e.target.value })}
                  className="w-full px-3 py-2 text-xs bg-white border border-[#CBD5E1] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]"
                >
                  <option value="">Select lender</option>
                  {lenders.map((l) => (
                    <option key={l._id} value={l._id}>
                      {l.lenderName} ({l.lenderCode})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
              {merchantItems.length > 0 && (
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-[#334155] mb-1.5">
                    Merchant Product (Optional)
                  </label>
                  <select
                    value={form.itemId}
                    onChange={(e) => handleItemSelect(e.target.value)}
                    className="w-full px-3 py-2 text-xs bg-white border border-[#CBD5E1] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]"
                  >
                    <option value="">Custom item...</option>
                    {merchantItems.map((it) => (
                      <option key={it._id} value={it._id}>
                        {it.itemName} (₹{Number(it.priceRupees || 0).toLocaleString('en-IN')})
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div className={merchantItems.length > 0 ? 'sm:col-span-2' : 'sm:col-span-2'}>
                <label className="block text-xs font-semibold text-[#334155] mb-1.5">
                  Product Name <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  value={form.itemName}
                  onChange={(e) => setForm({ ...form, itemName: e.target.value })}
                  placeholder="e.g. Smartphone / Laptop"
                  className="w-full px-3 py-2 text-xs border border-[#CBD5E1] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#334155] mb-1.5">
                  Quantity <span className="text-rose-500">*</span>
                </label>
                <input
                  type="number"
                  min={1}
                  value={form.quantity}
                  onChange={(e) => setForm({ ...form, quantity: e.target.value })}
                  className="w-full px-3 py-2 text-xs border border-[#CBD5E1] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#334155] mb-1.5">
                  Unit Price (₹) <span className="text-rose-500">*</span>
                </label>
                <input
                  type="number"
                  min={1}
                  value={form.unitPrice}
                  onChange={(e) => setForm({ ...form, unitPrice: e.target.value })}
                  placeholder="25000"
                  className="w-full px-3 py-2 text-xs border border-[#CBD5E1] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#334155] mb-1.5">EMI Scheme</label>
                <select
                  value={form.schemeName}
                  onChange={(e) => setForm({ ...form, schemeName: e.target.value })}
                  className="w-full px-3 py-2 text-xs bg-white border border-[#CBD5E1] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]"
                >
                  <option value="No-Cost EMI">No-Cost EMI</option>
                  <option value="Low-Cost EMI">Low-Cost EMI</option>
                  <option value="Standard EMI">Standard EMI</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#334155] mb-1.5">Tenure (Months)</label>
                <select
                  value={form.tenureMonths}
                  onChange={(e) => setForm({ ...form, tenureMonths: Number(e.target.value) })}
                  className="w-full px-3 py-2 text-xs bg-white border border-[#CBD5E1] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]"
                >
                  {[3, 6, 9, 12, 18, 24].map((m) => (
                    <option key={m} value={m}>{m} Months</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#334155] mb-1.5">Down Payment (₹)</label>
                <input
                  type="number"
                  min={0}
                  value={form.downPayment}
                  onChange={(e) => setForm({ ...form, downPayment: e.target.value })}
                  className="w-full px-3 py-2 text-xs border border-[#CBD5E1] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#334155] mb-1.5">Order Status</label>
                <select
                  value={form.orderStatus}
                  onChange={(e) => setForm({ ...form, orderStatus: e.target.value })}
                  className="w-full px-3 py-2 text-xs bg-white border border-[#CBD5E1] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]"
                >
                  <option value="Pending">Pending</option>
                  <option value="Processing">Processing</option>
                  <option value="Completed">Completed</option>
                </select>
              </div>
            </div>

            <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4 grid grid-cols-3 gap-4 text-xs">
              <div>
                <p className="text-[#64748B]">Total Order Amount</p>
                <p className="mt-1 text-base font-bold text-[#0F172A]">₹{totalAmount.toLocaleString('en-IN')}</p>
              </div>
              <div>
                <p className="text-[#64748B]">Financed Amount</p>
                <p className="mt-1 text-base font-bold text-[#1D4ED8]">₹{financedAmount.toLocaleString('en-IN')}</p>
              </div>
              <div>
                <p className="text-[#64748B]">Estimated Monthly EMI</p>
                <p className="mt-1 text-base font-bold text-[#15803D]">₹{monthlyEmi.toLocaleString('en-IN')}/mo</p>
              </div>
            </div>

            <div className="pt-2 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => navigate('/orders')}
                className="px-4 py-2 text-xs font-semibold text-[#475569] border border-[#CBD5E1] rounded-lg hover:bg-[#F8FAFC] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={mutation.isPending}
                className="px-5 py-2 text-xs font-semibold text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-lg cursor-pointer disabled:opacity-60"
              >
                {mutation.isPending ? 'Creating...' : 'Create Order'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
