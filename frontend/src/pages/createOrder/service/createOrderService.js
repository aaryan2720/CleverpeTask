import axiosInstance from '../../../api/axiosInstance';

export async function getOrderFormOptions() {
  const response = await axiosInstance.get('/orders/form-options');
  return response.data?.data ?? { customers: [], merchants: [], lenders: [], items: [] };
}

export async function createOrder(payload) {
  const response = await axiosInstance.post('/orders', payload);
  return response.data?.data;
}
