import {
  getOrdersStore,
  getOrderByIdFromStore,
  updateOrderInStore,
  deleteOrderFromStore,
} from '../../getAllOrders/service/ordersMockData';

export function fetchOrderDetail(id) {
  return getOrderByIdFromStore(id);
}

export function saveOrderChanges(id, payload) {
  return updateOrderInStore(id, payload);
}

export function deleteOrder(id) {
  return deleteOrderFromStore(id);
}

export function fetchOrderFormOptions() {
  const all = getOrdersStore();

  const customersMap = new Map();
  const merchantsMap = new Map();
  const lendersSet = new Set(['HDFC Bank', 'ICICI Bank', 'Axis Bank', 'Bajaj Finserv', 'Kotak Mahindra', 'Tata Capital']);

  all.forEach((o) => {
    if (!customersMap.has(o.customerId)) {
      customersMap.set(o.customerId, {
        customerId: o.customerId,
        customerName: o.customerName,
        customerPhone: o.customerPhone,
        customerCity: o.customerCity,
        customerEmail: o.customerEmail,
      });
    }
    if (!merchantsMap.has(o.merchantId)) {
      merchantsMap.set(o.merchantId, {
        merchantId: o.merchantId,
        merchantName: o.merchantName,
        merchantCategory: o.merchantCategory,
        merchantCity: o.merchantCity,
        merchantContact: o.merchantContact,
      });
    }
    lendersSet.add(o.lenderName);
  });

  return {
    customers: Array.from(customersMap.values()),
    merchants: Array.from(merchantsMap.values()),
    lenders: Array.from(lendersSet).sort(),
  };
}
