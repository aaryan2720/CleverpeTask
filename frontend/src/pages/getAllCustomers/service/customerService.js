import axiosInstance from '../../../api/axiosInstance';

export const CUSTOMER_CITIES = [
  'Mumbai',
  'Bengaluru',
  'Delhi',
  'Hyderabad',
  'Pune',
  'Chennai',
  'Kolkata',
  'Ahmedabad',
  'Jaipur',
  'Surat',
  'Lucknow',
  'Kochi',
];

function extractError(error, fallback) {
  return (
    error?.response?.data?.message ||
    error?.response?.data?.error ||
    error?.message ||
    fallback
  );
}

function normalizeStatus(status) {
  if (!status) return 'Active';
  return String(status).toUpperCase() === 'INACTIVE' ? 'Inactive' : 'Active';
}

function normalizeCustomer(item) {
  if (!item) return item;
  return {
    ...item,
    customerId: item.customerId || item._id,
    status: normalizeStatus(item.status),
  };
}

export async function getAllCustomers(params = {}) {
  try {
    const response = await axiosInstance.get('/customers', {
      params: { limit: 100, ...params },
    });
    const payload = response.data?.data ?? response.data;
    const list = Array.isArray(payload)
      ? payload
      : Array.isArray(payload?.customers)
        ? payload.customers
        : [];
    return list.map(normalizeCustomer);
  } catch (error) {
    throw new Error(extractError(error, 'Failed to fetch customers.'), {
      cause: error,
    });
  }
}

export async function getCustomerById(id) {
  try {
    const response = await axiosInstance.get(`/customers/${id}`);
    const payload = response.data?.data ?? response.data;
    return normalizeCustomer(payload?.customer ?? payload);
  } catch (error) {
    throw new Error(extractError(error, 'Failed to fetch customer details.'), {
      cause: error,
    });
  }
}

export async function createCustomer(customerData) {
  try {
    const body = {
      ...customerData,
      status: String(customerData.status || 'ACTIVE').toUpperCase(),
    };
    const response = await axiosInstance.post('/customers', body);
    const payload = response.data?.data ?? response.data;
    return normalizeCustomer(payload?.customer ?? payload);
  } catch (error) {
    throw new Error(extractError(error, 'Failed to create customer.'), {
      cause: error,
    });
  }
}

export async function updateCustomer(id, customerData) {
  try {
    const body = {
      ...customerData,
      ...(customerData.status
        ? { status: String(customerData.status).toUpperCase() }
        : {}),
    };
    const response = await axiosInstance.put(`/customers/${id}`, body);
    const payload = response.data?.data ?? response.data;
    return normalizeCustomer(payload?.customer ?? payload);
  } catch (error) {
    throw new Error(extractError(error, 'Failed to update customer.'), {
      cause: error,
    });
  }
}

export async function deleteCustomer(id) {
  try {
    const response = await axiosInstance.delete(`/customers/${id}`);
    return response.data?.data ?? response.data;
  } catch (error) {
    throw new Error(extractError(error, 'Failed to delete customer.'), {
      cause: error,
    });
  }
}
