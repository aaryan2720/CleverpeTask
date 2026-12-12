import { useEffect, useState } from 'react';
import { Calendar, Lock, ShoppingBag, Store, User, Wallet, X } from 'lucide-react';
import toast from 'react-hot-toast';
import Button from '../../../components/Button';
import { saveOrderChanges } from '../../getOrderById/service/orderDetailService';
import { formatDisplayDate, formatINR } from '../utils/orderFormatters';

const ORDER_STATUSES = ['Completed', 'Processing', 'Pending', 'Cancelled'];

const PRODUCT_DEFAULTS = {
  'CP-89421': 'Sony Bravia 55" 4K TV',
  'CP-89420': 'Omron Health Monitor',
  'CP-89419': 'Ather 450X Electric Scooter',
  'CP-89418': 'Sheesham Wood Sofa Set',
  'CP-89417': 'John Jacobs Eyewear',
  'CP-89416': 'Apple iPad Air M2',
};

const PRODUCT_SUGGESTIONS = [
  'Sony Bravia 55" 4K TV',
  'Omron Health Monitor',
  'Ather 450X Electric Scooter',
  'Sheesham Wood Sofa Set',
  'John Jacobs Eyewear',
  'Apple iPad Air M2',
  'Ather Rizta S Scooter',
  'Ergonomic Study Desk',
];

export default function EditOrderModal({ order, onClose, onSaved }) {
  const initialQty = Number(order.quantity || 1);
  const initialUnitPrice =
    order.unitPrice !== undefined
      ? Number(order.unitPrice)
      : Math.round((Number(order.orderAmount) || 0) / Math.max(initialQty, 1));

  const [productName, setProductName] = useState(
    order.productName || PRODUCT_DEFAULTS[order.orderId] || order.financingProduct || ''
  );
  const [quantity, setQuantity] = useState(String(initialQty));
  const [unitPrice, setUnitPrice] = useState(String(initialUnitPrice));
  const [orderStatus, setOrderStatus] = useState(order.orderStatus || 'Completed');

  useEffect(() => {
    const handleEscape = (e) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleEscape);
    return () => document.removeEventListener('keydown', handleEscape);
  }, [onClose]);

  const parsedQty = Math.max(1, Number.parseInt(quantity, 10) || 0);
  const parsedPrice = Math.max(0, Number(unitPrice) || 0);
  const totalAmount = parsedQty * parsedPrice;

  const isPaid =
    order.settlementStatus === 'Completed' || order.orderStatus === 'Completed';
  const downPayment = Number(order.downPayment ?? 0);
  const monthlyEmi = Number(order.monthlyEmi ?? Math.round(totalAmount / 6));
  const finalSettlement = Number(
    order.settlementAmount ?? Math.max(0, totalAmount - (order.platformFee ?? 860))
  );

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!productName.trim()) {
      toast.error('Product name is required.');
      return;
    }
    if (parsedQty < 1 || parsedPrice <= 0) {
      toast.error('Enter valid quantity and unit price.');
      return;
    }

    saveOrderChanges(order.id, {
      productName: productName.trim(),
      quantity: parsedQty,
      unitPrice: parsedPrice,
      orderAmount: totalAmount,
      orderStatus,
    });
    toast.success(`Order #${order.orderId} updated`);
    onSaved?.();
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="edit-order-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
    >
      <div
        aria-hidden="true"
        onClick={onClose}
        className="fixed inset-0 bg-[#0F172A]/50 backdrop-blur-[1px]"
      />

      <div className="relative z-10 max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-[12px] border border-[#E2E8F0] bg-[#FFFFFF] shadow-xl">
        {/* Header */}
        <div className="flex items-start justify-between px-6 pt-5 pb-3">
          <div>
            <div className="flex items-center gap-2.5">
              <h2
                id="edit-order-modal-title"
                className="text-[17px] font-bold text-[#0F172A]"
              >
                Edit Order
              </h2>
              <span className="rounded-md bg-[#EFF6FF] px-2 py-0.5 font-mono text-xs font-semibold text-[#1D4ED8]">
                #{order.orderId}
              </span>
            </div>
            <p className="mt-1 text-xs text-[#64748B]">
              Update the existing financing order information.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="cursor-pointer rounded-lg p-1.5 text-[#64748B] hover:bg-[#F1F5F9] hover:text-[#0F172A]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 px-6 pb-6 pt-2" noValidate>
          {/* Top 2 Read-Only Cards */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {/* Customer Information */}
            <div className="rounded-[10px] border border-[#E2E8F0] bg-[#FFFFFF] p-4">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-[#0F172A]">
                  <User className="h-3.5 w-3.5 text-[#1D4ED8]" />
                  <span>Customer Information</span>
                </span>
                <span className="inline-flex items-center gap-1 rounded bg-[#F1F5F9] px-2 py-0.5 text-[10px] font-medium text-[#64748B]">
                  <Lock className="h-2.5 w-2.5" />
                  <span>Read-only</span>
                </span>
              </div>
              <div className="mt-3 grid grid-cols-2 gap-3">
                <div>
                  <p className="text-[11px] text-[#64748B]">Customer Name</p>
                  <p className="mt-0.5 text-[13px] font-semibold text-[#0F172A]">
                    {order.customerName}
                  </p>
                </div>
                <div>
                  <p className="text-[11px] text-[#64748B]">Customer ID</p>
                  <p className="mt-0.5 font-mono text-[12.5px] font-medium text-[#0F172A]">
                    {order.customerId}
                  </p>
                </div>
              </div>
            </div>

            {/* Merchant Information */}
            <div className="rounded-[10px] border border-[#E2E8F0] bg-[#FFFFFF] p-4">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-[#0F172A]">
                  <Store className="h-3.5 w-3.5 text-[#1D4ED8]" />
                  <span>Merchant Information</span>
                </span>
                <span className="inline-flex items-center gap-1 rounded bg-[#F1F5F9] px-2 py-0.5 text-[10px] font-medium text-[#64748B]">
                  <Lock className="h-2.5 w-2.5" />
                  <span>Read-only</span>
                </span>
              </div>
              <div className="mt-3 grid grid-cols-2 gap-3">
                <div>
                  <p className="text-[11px] text-[#64748B]">Merchant Name</p>
                  <p className="mt-0.5 text-[13px] font-semibold text-[#0F172A]">
                    {order.merchantName}
                  </p>
                </div>
                <div>
                  <p className="text-[11px] text-[#64748B]">Merchant ID</p>
                  <p className="mt-0.5 font-mono text-[12.5px] font-medium text-[#0F172A]">
                    {order.merchantId}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Product Information Card */}
          <div className="rounded-[10px] border border-[#E2E8F0] bg-[#FFFFFF] p-4">
            <p className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-[#0F172A]">
              <ShoppingBag className="h-3.5 w-3.5 text-[#1D4ED8]" />
              <span>Product Information</span>
            </p>

            <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-12">
              <div className="sm:col-span-5">
                <label htmlFor="edit-order-product" className="block text-[11px] font-medium text-[#334155]">
                  Product Name <span className="text-[#DC2626]">*</span>
                </label>
                <input
                  id="edit-order-product"
                  list="order-product-options"
                  value={productName}
                  onChange={(e) => setProductName(e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-[13px] text-[#0F172A] focus:border-[#1D4ED8] focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/20"
                />
                <datalist id="order-product-options">
                  {PRODUCT_SUGGESTIONS.map((item) => (
                    <option key={item} value={item} />
                  ))}
                </datalist>
              </div>

              <div className="sm:col-span-2">
                <label htmlFor="edit-order-qty" className="block text-[11px] font-medium text-[#334155]">
                  Quantity <span className="text-[#DC2626]">*</span>
                </label>
                <input
                  id="edit-order-qty"
                  type="number"
                  min={1}
                  value={quantity}
                  onChange={(e) => setQuantity(e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-[13px] text-[#0F172A] tabular-nums focus:border-[#1D4ED8] focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/20"
                />
              </div>

              <div className="sm:col-span-3">
                <label htmlFor="edit-order-price" className="block text-[11px] font-medium text-[#334155]">
                  Unit Price (₹) <span className="text-[#DC2626]">*</span>
                </label>
                <div className="mt-1.5 flex items-center rounded-lg border border-[#E2E8F0] bg-white px-2.5 focus-within:border-[#1D4ED8] focus-within:ring-2 focus-within:ring-[#1D4ED8]/20">
                  <span className="text-xs text-[#64748B]">₹</span>
                  <input
                    id="edit-order-price"
                    type="number"
                    min={0}
                    value={unitPrice}
                    onChange={(e) => setUnitPrice(e.target.value)}
                    className="w-full px-1.5 py-2 text-[13px] text-[#0F172A] tabular-nums focus:outline-none"
                  />
                </div>
              </div>

              <div className="sm:col-span-2">
                <span className="block text-[11px] font-medium text-[#334155]">
                  Total Amount
                </span>
                <div className="mt-1.5 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2 text-[13px] font-bold text-[#0F172A] tabular-nums">
                  {formatINR(totalAmount)}
                </div>
              </div>
            </div>
          </div>

          {/* Bottom 2 Cards: Order Information + Settlement Information */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {/* Order Information */}
            <div className="rounded-[10px] border border-[#E2E8F0] bg-[#FFFFFF] p-4">
              <p className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-[#0F172A]">
                <Calendar className="h-3.5 w-3.5 text-[#1D4ED8]" />
                <span>Order Information</span>
              </p>
              <div className="mt-3 grid grid-cols-2 gap-3">
                <div>
                  <span className="block text-[11px] font-medium text-[#64748B]">
                    Order Date
                  </span>
                  <div className="mt-1.5 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2 text-[13px] text-[#475569] tabular-nums">
                    {formatDisplayDate(order.orderDate)}
                  </div>
                </div>
                <div>
                  <label htmlFor="edit-order-status" className="block text-[11px] font-medium text-[#334155]">
                    Order Status <span className="text-[#DC2626]">*</span>
                  </label>
                  <select
                    id="edit-order-status"
                    value={orderStatus}
                    onChange={(e) => setOrderStatus(e.target.value)}
                    className="mt-1.5 w-full rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-[13px] font-medium text-[#0F172A] focus:border-[#1D4ED8] focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/20"
                  >
                    {ORDER_STATUSES.map((status) => (
                      <option key={status} value={status}>
                        {status}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            {/* Settlement Information */}
            <div className="rounded-[10px] border border-[#E2E8F0] bg-[#FFFFFF] p-4">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-[#0F172A]">
                  <Wallet className="h-3.5 w-3.5 text-[#1D4ED8]" />
                  <span>Settlement Information</span>
                </span>
                <span
                  className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                    isPaid
                      ? 'bg-[#DCFCE7] text-[#15803D]'
                      : 'bg-[#FEF3C7] text-[#B45309]'
                  }`}
                >
                  <span
                    className={`h-1.5 w-1.5 rounded-full ${
                      isPaid ? 'bg-[#15803D]' : 'bg-[#B45309]'
                    }`}
                  />
                  <span>{isPaid ? 'Paid' : order.settlementStatus || 'Pending'}</span>
                </span>
              </div>

              <div className="mt-3 grid grid-cols-2 gap-x-3 gap-y-2.5 text-xs">
                <div>
                  <p className="text-[11px] text-[#64748B]">Selected EMI Scheme</p>
                  <p className="mt-0.5 font-semibold text-[#0F172A]">
                    {order.financingScheme || '6 Months No-Cost EMI'}
                  </p>
                </div>
                <div>
                  <p className="text-[11px] text-[#64748B]">Monthly EMI Amount</p>
                  <p className="mt-0.5 font-semibold text-[#0F172A] tabular-nums">
                    {formatINR(monthlyEmi)} / mo
                  </p>
                </div>
                <div>
                  <p className="text-[11px] text-[#64748B]">Down Payment</p>
                  <p className="mt-0.5 font-semibold text-[#0F172A] tabular-nums">
                    {formatINR(downPayment)}
                  </p>
                </div>
                <div>
                  <p className="text-[11px] text-[#64748B]">Final Merchant Settlement</p>
                  <p className="mt-0.5 font-semibold text-[#0F172A] tabular-nums">
                    {formatINR(finalSettlement)}
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-2">
            <Button variant="secondary" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" variant="primary">
              Save Changes
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
