import axiosInstance from '../../../api/axiosInstance';

export async function fetchOrderDetail(id) {
  const response = await axiosInstance.get(`/orders/${id}`);
  return response.data?.data ?? response.data;
}

export async function saveOrderChanges(id, payload) {
  const response = await axiosInstance.put(`/orders/${id}`, payload);
  return response.data?.data ?? response.data;
}

export async function deleteOrder(id) {
  const response = await axiosInstance.delete(`/orders/${id}`);
  return response.data?.data ?? response.data;
}

export async function fetchOrderFormOptions() {
  const [customersRes, merchantsRes, lendersRes] = await Promise.all([
    axiosInstance.get('/customers', { params: { limit: 100 } }),
    axiosInstance.get('/merchants', { params: { limit: 100 } }),
    axiosInstance.get('/lenders', { params: { limit: 100 } }),
  ]);

  const customersRaw = customersRes.data?.data?.customers ?? customersRes.data?.data ?? [];
  const merchantsRaw = merchantsRes.data?.data?.merchants ?? merchantsRes.data?.data ?? [];
  const lendersRaw = lendersRes.data?.data?.lenders ?? lendersRes.data?.data ?? [];

  return {
    customers: customersRaw.map((c) => ({
      customerId: c._id,
      customerName: c.fullName,
      customerPhone: c.phone,
      customerCity: c.city,
      customerEmail: c.email,
    })),
    merchants: merchantsRaw.map((m) => ({
      merchantId: m._id,
      merchantName: m.businessName,
      merchantCategory: m.businessCategory,
      merchantCity: m.city,
      merchantContact: m.ownerName,
    })),
    lenders: lendersRaw.map((l) => l.lenderName).filter(Boolean).sort(),
  };
}
