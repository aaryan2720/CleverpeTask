import { Link, useNavigate } from 'react-router-dom';
import { Eye, Pencil, Trash2 } from 'lucide-react';
import StatusBadge from '../../../components/StatusBadge';
import { formatDisplayDate, formatINR } from '../utils/orderFormatters';

const DEFAULT_PRODUCTS_BY_ID = {
  'CP-89421': 'Sony Bravia 55" 4K TV',
  'CP-89420': 'Omron Health Monitor',
  'CP-89419': 'Ather 450X Electric Scooter',
  'CP-89418': 'Sheesham Wood Sofa Set',
  'CP-89417': 'John Jacobs Eyewear',
  'CP-89416': 'Apple iPad Air M2',
  'CP-89415': 'Ather Rizta S Scooter',
  'CP-89414': 'Ergonomic Study Desk',
};

function formatDisplayOrderId(orderId = '') {
  const clean = String(orderId).replace(/^#/, '');
  if (clean.startsWith('CP-')) return `#TB-${clean.slice(3)}`;
  return `#${clean}`;
}

export default function OrdersTable({
  orders = [],
  totalCount = 0,
  onEditClick,
  onDeleteClick,
  footer,
}) {
  const navigate = useNavigate();

  return (
    <section className="overflow-hidden rounded-[12px] border border-[#e2e8f0] bg-white shadow-[0px_1px_2px_0px_#0000000d]">
      {/* Table Header Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#e2e8f0] px-[24px] pt-[16px] pb-[17px]">
        <div className="flex items-center gap-[8px]">
          <h3 className="text-[16px] font-semibold leading-[24px] text-[#0f172a]">All Orders</h3>
          <span className="inline-flex items-center rounded-full bg-[#eff6ff] px-[8px] py-[2px] text-[12px] font-medium leading-[16px] tracking-[0.12px] text-[#1d4ed8]">
            {totalCount} records
          </span>
        </div>
        <p className="text-[13px] font-normal leading-[18px] text-[#475569]">
          Financing orders across merchants, customers, and products
        </p>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full min-w-[960px] border-collapse text-left">
          <thead>
            <tr className="border-b border-[#e2e8f0] bg-[#f8fafc]">
              <th className="px-3 py-[10px] text-[11px] font-semibold uppercase leading-[16px] tracking-[0.66px] text-[#475569]">
                ORDER ID
              </th>
              <th className="px-2.5 py-[10px] text-[11px] font-semibold uppercase leading-[16px] tracking-[0.66px] text-[#475569]">
                CUSTOMER
              </th>
              <th className="px-2.5 py-[10px] text-[11px] font-semibold uppercase leading-[16px] tracking-[0.66px] text-[#475569]">
                MERCHANT
              </th>
              <th className="px-2.5 py-[10px] text-[11px] font-semibold uppercase leading-[16px] tracking-[0.66px] text-[#475569]">
                PRODUCT
              </th>
              <th className="px-2.5 py-[10px] text-center text-[11px] font-semibold uppercase leading-[16px] tracking-[0.66px] text-[#475569]">
                QTY
              </th>
              <th className="px-2.5 py-[10px] text-[11px] font-semibold uppercase leading-[16px] tracking-[0.66px] text-[#475569]">
                ORDER DATE
              </th>
              <th className="px-2.5 py-[10px] text-right text-[11px] font-semibold uppercase leading-[16px] tracking-[0.66px] text-[#475569]">
                TOTAL AMOUNT
              </th>
              <th className="px-2.5 py-[10px] text-[11px] font-semibold uppercase leading-[16px] tracking-[0.66px] text-[#475569]">
                ORDER STATUS
              </th>
              <th className="px-3 py-[10px] text-right text-[11px] font-semibold uppercase leading-[16px] tracking-[0.66px] text-[#475569]">
                ACTIONS
              </th>
            </tr>
          </thead>

          <tbody>
            {orders.length === 0 ? (
              <tr>
                <td colSpan={9} className="px-[24px] py-[40px] text-center text-[14px] text-[#64748b]">
                  No orders match your current filters.
                </td>
              </tr>
            ) : (
              orders.map((order) => {
                const productLabel =
                  order.productName ||
                  DEFAULT_PRODUCTS_BY_ID[order.orderId] ||
                  order.financingProduct ||
                  'Consumer Durable';
                const qty = order.quantity ?? 1;

                return (
                  <tr
                    key={order.id}
                    onClick={() => navigate(`/orders/${order.id}`)}
                    className="cursor-pointer border-t border-[#f1f5f9] transition-colors hover:bg-[#f8fafc]/70"
                  >
                    <td className="px-3 py-[18px] font-mono text-[13px] font-medium leading-[18px] text-[#1d4ed8] whitespace-nowrap">
                      <Link
                        to={`/orders/${order.id}`}
                        onClick={(e) => e.stopPropagation()}
                        className="hover:underline"
                      >
                        {formatDisplayOrderId(order.orderId)}
                      </Link>
                    </td>
                    <td className="px-2.5 py-[18px] text-[13.5px] font-medium leading-[20px] text-[#0f172a] whitespace-nowrap">
                      {order.customerName}
                    </td>
                    <td className="px-2.5 py-[18px] text-[13px] font-normal leading-[18px] text-[#475569] whitespace-nowrap">
                      {order.merchantName}
                    </td>
                    <td className="px-2.5 py-[18px] text-[13px] font-normal leading-[18px] text-[#0f172a] whitespace-nowrap">
                      {productLabel}
                    </td>
                    <td className="px-2.5 py-[18px] text-center text-[13px] font-medium text-[#0f172a] tabular-nums whitespace-nowrap">
                      {qty}
                    </td>
                    <td className="px-2.5 py-[18px] text-[13px] font-normal leading-[18px] text-[#475569] tabular-nums whitespace-nowrap">
                      {formatDisplayDate(order.orderDate)}
                    </td>
                    <td className="px-2.5 py-[18px] text-right text-[13.5px] font-semibold leading-[20px] text-[#0f172a] tabular-nums whitespace-nowrap">
                      {formatINR(order.orderAmount)}
                    </td>
                    <td className="px-2.5 py-[18px] whitespace-nowrap">
                      <StatusBadge status={order.orderStatus} />
                    </td>
                    <td className="px-3 py-[14px] text-right whitespace-nowrap">
                      <div
                        onClick={(e) => e.stopPropagation()}
                        className="inline-flex items-center justify-end gap-[4px]"
                      >
                        <Link
                          to={`/orders/${order.id}`}
                          onClick={(e) => e.stopPropagation()}
                          title={`View details for ${order.orderId}`}
                          className="rounded-[8px] p-[6px] text-[#475569] transition-colors hover:bg-[#f1f5f9] hover:text-[#1d4ed8]"
                        >
                          <Eye className="size-[18px]" strokeWidth={1.75} />
                        </Link>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onEditClick(order);
                          }}
                          title={`Edit order ${order.orderId}`}
                          className="cursor-pointer rounded-[8px] p-[6px] text-[#475569] transition-colors hover:bg-[#f1f5f9] hover:text-[#1d4ed8]"
                        >
                          <Pencil className="size-[18px]" strokeWidth={1.75} />
                        </button>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onDeleteClick(order);
                          }}
                          title={`Delete order ${order.orderId}`}
                          className="cursor-pointer rounded-[8px] p-[6px] text-[#475569] transition-colors hover:bg-[#fef2f2] hover:text-[#dc2626]"
                        >
                          <Trash2 className="size-[18px]" strokeWidth={1.75} />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {footer}
    </section>
  );
}
