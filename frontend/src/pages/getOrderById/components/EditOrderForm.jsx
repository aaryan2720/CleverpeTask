import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { ChevronDown } from 'lucide-react';
import toast from 'react-hot-toast';
import { fetchOrderFormOptions, saveOrderChanges } from '../service/orderDetailService';

const ORDER_STATUSES = ['Completed', 'Processing', 'Pending', 'Cancelled'];
const FINANCING_PRODUCTS = ['No-Cost EMI', 'Standard EMI', 'Low-Cost EMI', 'PayLater'];
const SETTLEMENT_STATUSES = ['Completed', 'Processing', 'Pending', 'Failed'];

function FormActionButtons({ orderId }) {
  return (
    <div className="flex items-center gap-[8px]">
      <Link
        to={`/orders/${orderId}`}
        className="rounded-[8px] border border-[#e2e8f0] bg-white px-[17px] py-[9px] text-[14px] font-medium leading-[20px] text-[#0f172a] hover:bg-[#f8fafc]"
      >
        Cancel
      </Link>
      <button
        type="submit"
        className="rounded-[8px] bg-[#1d4ed8] px-[16px] py-[9px] text-[14px] font-medium leading-[20px] text-white shadow-[0px_1px_1px_#0000000d] hover:bg-[#0037b0] cursor-pointer"
      >
        Save Changes
      </button>
    </div>
  );
}

export default function EditOrderForm({ order }) {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { data: options } = useQuery({
    queryKey: ['order-form-options'],
    queryFn: fetchOrderFormOptions,
  });
  const customers = options?.customers || [];
  const merchants = options?.merchants || [];
  const lenders = options?.lenders || [order.lenderName].filter(Boolean);

  const [form, setForm] = useState({
    orderDate: order.orderDate,
    orderStatus: order.orderStatus,
    customerId: order.customerId,
    merchantId: order.merchantId,
    lenderName: order.lenderName,
    financingProduct: order.financingProduct,
    financingScheme: order.financingScheme,
    orderAmount: String(order.orderAmount),
    downPayment: String(order.downPayment),
    monthlyEmi: String(order.monthlyEmi),
    settlementAmount: String(order.settlementAmount),
    settlementStatus: order.settlementStatus,
    settlementDate: order.settlementDate || '',
  });

  const selectedCustomer =
    customers.find((c) => c.customerId === form.customerId) || {
      customerId: order.customerId,
      customerName: order.customerName,
      customerPhone: order.customerPhone,
      customerCity: order.customerCity,
      customerEmail: order.customerEmail,
    };

  const selectedMerchant =
    merchants.find((m) => m.merchantId === form.merchantId) || {
      merchantId: order.merchantId,
      merchantName: order.merchantName,
      merchantCategory: order.merchantCategory,
      merchantCity: order.merchantCity,
      merchantContact: order.merchantContact,
    };

  const updateField = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await saveOrderChanges(order.id, {
        ...selectedCustomer,
        ...selectedMerchant,
        orderDate: form.orderDate,
        orderStatus: form.orderStatus,
        lenderName: form.lenderName,
        financingProduct: form.financingProduct,
        financingScheme: form.financingScheme,
        orderAmount: Number(form.orderAmount) || 0,
        downPayment: Number(form.downPayment) || 0,
        monthlyEmi: Number(form.monthlyEmi) || 0,
        settlementAmount: Number(form.settlementAmount) || 0,
        settlementStatus: form.settlementStatus,
        settlementDate: form.settlementDate,
      });
      queryClient.invalidateQueries({ queryKey: ['order', order.id] });
      queryClient.invalidateQueries({ queryKey: ['orders'] });
      toast.success(`Order #${order.orderId} updated`);
      navigate(`/orders/${order.id}`);
    } catch (error) {
      toast.error(error?.response?.data?.message || error?.message || 'Failed to update order.');
    }
  };

  return (
    <form onSubmit={handleSubmit} className="flex max-w-[1024px] flex-col gap-[24px]">
      {/* Form Header */}
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-col gap-[4px]">
          <h2 className="text-[24px] font-bold leading-[32px] tracking-[-0.48px] text-[#0f172a]">
            Edit Order #{order.orderId}
          </h2>
          <p className="text-[14px] font-normal leading-[20px] text-[#475569]">
            Update order details, financing terms, and merchant settlement records.
          </p>
        </div>
        <FormActionButtons orderId={order.id} />
      </header>

      {/* Section A — Order Information */}
      <section className="flex flex-col gap-[16px] rounded-[12px] border border-[#e2e8f0] bg-white p-[25px] shadow-[0px_1px_1px_#0000000d]">
        <h3 className="border-b border-[#f1f5f9] pb-[9px] text-[16px] font-semibold leading-[24px] text-[#0f172a]">
          Section A — Order Information
        </h3>
        <div className="grid grid-cols-1 gap-[16px] md:grid-cols-3">
          <label className="flex flex-col gap-[4px]">
            <span className="text-[12px] font-medium leading-[16px] tracking-[0.12px] text-[#0f172a]">
              Order ID (Read-only)
            </span>
            <input
              type="text"
              readOnly
              value={order.orderId}
              className="rounded-[8px] border border-[#e2e8f0] bg-[#f8fafc] px-[17px] py-[9px] font-mono text-[13px] font-medium text-[#475569] focus:outline-none"
            />
          </label>

          <label className="flex flex-col gap-[4px]">
            <span className="text-[12px] font-medium leading-[16px] tracking-[0.12px] text-[#0f172a]">
              Order Date <span className="text-[#dc2626]">*</span>
            </span>
            <input
              type="date"
              required
              value={form.orderDate}
              onChange={(e) => updateField('orderDate', e.target.value)}
              className="rounded-[8px] border border-[#e2e8f0] bg-white px-[17px] py-[9px] text-[14px] text-[#0f172a] focus:border-[#1d4ed8] focus:outline-none"
            />
          </label>

          <label className="flex flex-col gap-[4px]">
            <span className="text-[12px] font-medium leading-[16px] tracking-[0.12px] text-[#0f172a]">
              Order Status <span className="text-[#dc2626]">*</span>
            </span>
            <div className="relative">
              <select
                value={form.orderStatus}
                onChange={(e) => updateField('orderStatus', e.target.value)}
                className="w-full appearance-none rounded-[8px] border border-[#e2e8f0] bg-white py-[9px] pl-[17px] pr-[36px] text-[14px] text-[#0f172a] focus:border-[#1d4ed8] focus:outline-none cursor-pointer"
              >
                {ORDER_STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
              <ChevronDown className="pointer-events-none absolute right-[12px] top-1/2 size-[16px] -translate-y-1/2 text-[#64748b]" />
            </div>
          </label>
        </div>
      </section>

      {/* Section B & C — Customer & Merchant Information */}
      <div className="grid grid-cols-1 gap-[24px] lg:grid-cols-2">
        <section className="flex flex-col gap-[16px] rounded-[12px] border border-[#e2e8f0] bg-white p-[25px] shadow-[0px_1px_1px_#0000000d]">
          <h3 className="border-b border-[#f1f5f9] pb-[9px] text-[16px] font-semibold leading-[24px] text-[#0f172a]">
            Section B — Customer Information
          </h3>
          <label className="flex flex-col gap-[4px]">
            <span className="text-[12px] font-medium leading-[16px] tracking-[0.12px] text-[#0f172a]">
              Select Customer <span className="text-[#dc2626]">*</span>
            </span>
            <div className="relative">
              <select
                value={form.customerId}
                onChange={(e) => updateField('customerId', e.target.value)}
                className="w-full appearance-none rounded-[8px] border border-[#e2e8f0] bg-white py-[9px] pl-[17px] pr-[36px] text-[14px] text-[#0f172a] focus:border-[#1d4ed8] focus:outline-none cursor-pointer"
              >
                {customers.map((c) => (
                  <option key={c.customerId} value={c.customerId}>
                    {c.customerName} ({c.customerId})
                  </option>
                ))}
              </select>
              <ChevronDown className="pointer-events-none absolute right-[12px] top-1/2 size-[16px] -translate-y-1/2 text-[#64748b]" />
            </div>
          </label>

          <div className="grid grid-cols-2 gap-[8px] rounded-[8px] border border-[#f1f5f9] bg-[#f8fafc] p-[17px]">
            <div>
              <p className="text-[12px] font-medium leading-[16px] text-[#64748b]">Phone</p>
              <p className="text-[13px] text-[#0f172a]">{selectedCustomer.customerPhone}</p>
            </div>
            <div>
              <p className="text-[12px] font-medium leading-[16px] text-[#64748b]">City</p>
              <p className="text-[13px] text-[#0f172a]">{selectedCustomer.customerCity}</p>
            </div>
            <div className="col-span-2">
              <p className="text-[12px] font-medium leading-[16px] text-[#64748b]">Email</p>
              <p className="text-[13px] text-[#0f172a]">{selectedCustomer.customerEmail}</p>
            </div>
          </div>
        </section>

        <section className="flex flex-col gap-[16px] rounded-[12px] border border-[#e2e8f0] bg-white p-[25px] shadow-[0px_1px_1px_#0000000d]">
          <h3 className="border-b border-[#f1f5f9] pb-[9px] text-[16px] font-semibold leading-[24px] text-[#0f172a]">
            Section C — Merchant Information
          </h3>
          <label className="flex flex-col gap-[4px]">
            <span className="text-[12px] font-medium leading-[16px] tracking-[0.12px] text-[#0f172a]">
              Select Merchant <span className="text-[#dc2626]">*</span>
            </span>
            <div className="relative">
              <select
                value={form.merchantId}
                onChange={(e) => updateField('merchantId', e.target.value)}
                className="w-full appearance-none rounded-[8px] border border-[#e2e8f0] bg-white py-[9px] pl-[17px] pr-[36px] text-[14px] text-[#0f172a] focus:border-[#1d4ed8] focus:outline-none cursor-pointer"
              >
                {merchants.map((m) => (
                  <option key={m.merchantId} value={m.merchantId}>
                    {m.merchantName} ({m.merchantId})
                  </option>
                ))}
              </select>
              <ChevronDown className="pointer-events-none absolute right-[12px] top-1/2 size-[16px] -translate-y-1/2 text-[#64748b]" />
            </div>
          </label>

          <div className="grid grid-cols-2 gap-[8px] rounded-[8px] border border-[#f1f5f9] bg-[#f8fafc] p-[17px]">
            <div>
              <p className="text-[12px] font-medium leading-[16px] text-[#64748b]">Category</p>
              <p className="text-[13px] text-[#0f172a]">{selectedMerchant.merchantCategory}</p>
            </div>
            <div>
              <p className="text-[12px] font-medium leading-[16px] text-[#64748b]">City</p>
              <p className="text-[13px] text-[#0f172a]">{selectedMerchant.merchantCity}</p>
            </div>
            <div className="col-span-2">
              <p className="text-[12px] font-medium leading-[16px] text-[#64748b]">Contact Person</p>
              <p className="text-[13px] text-[#0f172a]">{selectedMerchant.merchantContact}</p>
            </div>
          </div>
        </section>
      </div>

      {/* Section D — Financing Information */}
      <section className="flex flex-col gap-[16px] rounded-[12px] border border-[#e2e8f0] bg-white p-[25px] shadow-[0px_1px_1px_#0000000d]">
        <h3 className="border-b border-[#f1f5f9] pb-[9px] text-[16px] font-semibold leading-[24px] text-[#0f172a]">
          Section D — Financing Information
        </h3>
        <div className="grid grid-cols-1 gap-[16px] md:grid-cols-3">
          <label className="flex flex-col gap-[4px]">
            <span className="text-[12px] font-medium leading-[16px] tracking-[0.12px] text-[#0f172a]">
              Lender <span className="text-[#dc2626]">*</span>
            </span>
            <div className="relative">
              <select
                value={form.lenderName}
                onChange={(e) => updateField('lenderName', e.target.value)}
                className="w-full appearance-none rounded-[8px] border border-[#e2e8f0] bg-white py-[9px] pl-[17px] pr-[36px] text-[14px] text-[#0f172a] focus:border-[#1d4ed8] focus:outline-none cursor-pointer"
              >
                {lenders.map((l) => (
                  <option key={l} value={l}>
                    {l}
                  </option>
                ))}
              </select>
              <ChevronDown className="pointer-events-none absolute right-[12px] top-1/2 size-[16px] -translate-y-1/2 text-[#64748b]" />
            </div>
          </label>

          <label className="flex flex-col gap-[4px]">
            <span className="text-[12px] font-medium leading-[16px] tracking-[0.12px] text-[#0f172a]">
              Financing Product <span className="text-[#dc2626]">*</span>
            </span>
            <div className="relative">
              <select
                value={form.financingProduct}
                onChange={(e) => updateField('financingProduct', e.target.value)}
                className="w-full appearance-none rounded-[8px] border border-[#e2e8f0] bg-white py-[9px] pl-[17px] pr-[36px] text-[14px] text-[#0f172a] focus:border-[#1d4ed8] focus:outline-none cursor-pointer"
              >
                {FINANCING_PRODUCTS.map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>
              <ChevronDown className="pointer-events-none absolute right-[12px] top-1/2 size-[16px] -translate-y-1/2 text-[#64748b]" />
            </div>
          </label>

          <label className="flex flex-col gap-[4px]">
            <span className="text-[12px] font-medium leading-[16px] tracking-[0.12px] text-[#0f172a]">
              Financing Scheme <span className="text-[#dc2626]">*</span>
            </span>
            <input
              type="text"
              required
              value={form.financingScheme}
              onChange={(e) => updateField('financingScheme', e.target.value)}
              className="rounded-[8px] border border-[#e2e8f0] bg-white px-[17px] py-[9px] text-[14px] text-[#0f172a] focus:border-[#1d4ed8] focus:outline-none"
            />
          </label>

          <label className="flex flex-col gap-[4px]">
            <span className="text-[12px] font-medium leading-[16px] tracking-[0.12px] text-[#0f172a]">
              Order Amount (₹) <span className="text-[#dc2626]">*</span>
            </span>
            <input
              type="number"
              min="1"
              required
              value={form.orderAmount}
              onChange={(e) => updateField('orderAmount', e.target.value)}
              className="rounded-[8px] border border-[#e2e8f0] bg-white px-[17px] py-[9px] text-[14px] text-[#0f172a] focus:border-[#1d4ed8] focus:outline-none"
            />
          </label>

          <label className="flex flex-col gap-[4px]">
            <span className="text-[12px] font-medium leading-[16px] tracking-[0.12px] text-[#0f172a]">
              Down Payment (₹) <span className="text-[#dc2626]">*</span>
            </span>
            <input
              type="number"
              min="0"
              required
              value={form.downPayment}
              onChange={(e) => updateField('downPayment', e.target.value)}
              className="rounded-[8px] border border-[#e2e8f0] bg-white px-[17px] py-[9px] text-[14px] text-[#0f172a] focus:border-[#1d4ed8] focus:outline-none"
            />
          </label>

          <label className="flex flex-col gap-[4px]">
            <span className="text-[12px] font-medium leading-[16px] tracking-[0.12px] text-[#0f172a]">
              Monthly EMI Amount (₹) <span className="text-[#dc2626]">*</span>
            </span>
            <input
              type="number"
              min="1"
              required
              value={form.monthlyEmi}
              onChange={(e) => updateField('monthlyEmi', e.target.value)}
              className="rounded-[8px] border border-[#e2e8f0] bg-white px-[17px] py-[9px] text-[14px] text-[#0f172a] focus:border-[#1d4ed8] focus:outline-none"
            />
          </label>
        </div>
      </section>

      {/* Section E — Settlement Information */}
      <section className="flex flex-col gap-[16px] rounded-[12px] border border-[#e2e8f0] bg-white p-[25px] shadow-[0px_1px_1px_#0000000d]">
        <div className="flex items-center justify-between border-b border-[#f1f5f9] pb-[9px]">
          <h3 className="text-[16px] font-semibold leading-[24px] text-[#0f172a]">
            Section E — Settlement Information
          </h3>
          <span className="text-[12px] font-medium leading-[16px] tracking-[0.12px] text-[#1d4ed8]">
            Lender → Merchant
          </span>
        </div>

        <div className="grid grid-cols-1 gap-[16px] md:grid-cols-3">
          <label className="flex flex-col gap-[4px]">
            <span className="text-[12px] font-medium leading-[16px] tracking-[0.12px] text-[#0f172a]">
              Merchant Settlement Amount (₹) <span className="text-[#dc2626]">*</span>
            </span>
            <input
              type="number"
              min="0"
              required
              value={form.settlementAmount}
              onChange={(e) => updateField('settlementAmount', e.target.value)}
              className="rounded-[8px] border border-[#e2e8f0] bg-white px-[17px] py-[9px] text-[14px] text-[#0f172a] focus:border-[#1d4ed8] focus:outline-none"
            />
          </label>

          <label className="flex flex-col gap-[4px]">
            <span className="text-[12px] font-medium leading-[16px] tracking-[0.12px] text-[#0f172a]">
              Settlement Payment Status <span className="text-[#dc2626]">*</span>
            </span>
            <div className="relative">
              <select
                value={form.settlementStatus}
                onChange={(e) => updateField('settlementStatus', e.target.value)}
                className="w-full appearance-none rounded-[8px] border border-[#e2e8f0] bg-white py-[9px] pl-[17px] pr-[36px] text-[14px] text-[#0f172a] focus:border-[#1d4ed8] focus:outline-none cursor-pointer"
              >
                {SETTLEMENT_STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
              <ChevronDown className="pointer-events-none absolute right-[12px] top-1/2 size-[16px] -translate-y-1/2 text-[#64748b]" />
            </div>
          </label>

          <label className="flex flex-col gap-[4px]">
            <span className="text-[12px] font-medium leading-[16px] tracking-[0.12px] text-[#0f172a]">
              Settlement Date
            </span>
            <input
              type="date"
              value={form.settlementDate}
              onChange={(e) => updateField('settlementDate', e.target.value)}
              className="rounded-[8px] border border-[#e2e8f0] bg-white px-[17px] py-[9px] text-[14px] text-[#0f172a] focus:border-[#1d4ed8] focus:outline-none"
            />
          </label>
        </div>
      </section>

      <div className="flex justify-end pt-[8px]">
        <FormActionButtons orderId={order.id} />
      </div>
    </form>
  );
}
