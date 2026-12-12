import axiosInstance from '../../../api/axiosInstance';

export const MERCHANT_CATEGORIES = [
  'Electronics',
  'Home Appliances',
  'Furniture',
  'Fashion',
  'Mobiles & Tablets',
  'Fitness & Sports',
  'Education & Courses',
  'Jewellery',
];

export const MERCHANT_CITIES = [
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

function normalizeMerchant(item) {
  if (!item) return item;
  return {
    ...item,
    merchantId: item.merchantId || item._id,
    status: normalizeStatus(item.status),
  };
}

export async function getAllMerchants(params = {}) {
  try {
    const response = await axiosInstance.get('/merchants', {
      params: { limit: 100, ...params },
    });
    const payload = response.data?.data ?? response.data;
    const list = Array.isArray(payload)
      ? payload
      : Array.isArray(payload?.merchants)
        ? payload.merchants
        : [];
    return list.map(normalizeMerchant);
  } catch (error) {
    throw new Error(extractError(error, 'Failed to fetch merchants.'), {
      cause: error,
    });
  }
}

export async function getMerchantById(id) {
  try {
    const response = await axiosInstance.get(`/merchants/${id}`);
    const payload = response.data?.data ?? response.data;
    const merchant = payload?.merchant ?? payload;
    if (!merchant) throw new Error('Merchant not found.');
    return normalizeMerchant(merchant);
  } catch (error) {
    throw new Error(extractError(error, 'Failed to fetch merchant details.'), {
      cause: error,
    });
  }
}

export async function createMerchant(merchantData) {
  try {
    const body = {
      ...merchantData,
      status: String(merchantData.status || 'ACTIVE').toUpperCase(),
    };
    const response = await axiosInstance.post('/merchants', body);
    const payload = response.data?.data ?? response.data;
    return normalizeMerchant(payload?.merchant ?? payload);
  } catch (error) {
    throw new Error(extractError(error, 'Failed to create merchant.'), {
      cause: error,
    });
  }
}

export async function updateMerchant(id, merchantData) {
  try {
    const body = {
      ...merchantData,
      ...(merchantData.status
        ? { status: String(merchantData.status).toUpperCase() }
        : {}),
    };
    const response = await axiosInstance.put(`/merchants/${id}`, body);
    const payload = response.data?.data ?? response.data;
    return normalizeMerchant(payload?.merchant ?? payload);
  } catch (error) {
    throw new Error(extractError(error, 'Failed to update merchant.'), {
      cause: error,
    });
  }
}

export async function deleteMerchant(id) {
  try {
    const response = await axiosInstance.delete(`/merchants/${id}`);
    return response.data?.data ?? response.data;
  } catch (error) {
    throw new Error(extractError(error, 'Failed to delete merchant.'), {
      cause: error,
    });
  }
}
