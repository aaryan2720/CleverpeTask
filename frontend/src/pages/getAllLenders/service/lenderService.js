import axiosInstance from '../../../api/axiosInstance';

function extractErrorMessage(error, fallback) {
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

function normalizeLender(item) {
  if (!item) return item;
  const associated = item.associatedOrders ?? item.orderCount ?? 0;
  return {
    ...item,
    lenderId: item.lenderId || item._id,
    associatedOrders: associated,
    orderCount: item.orderCount ?? associated,
    status: normalizeStatus(item.status),
  };
}

export async function getAllLenders(params = {}) {
  try {
    const response = await axiosInstance.get('/lenders', {
      params: { limit: 100, ...params },
    });
    const payload = response.data?.data ?? response.data;
    const list = Array.isArray(payload)
      ? payload
      : Array.isArray(payload?.lenders)
        ? payload.lenders
        : [];
    return list.map(normalizeLender);
  } catch (error) {
    throw new Error(extractErrorMessage(error, 'Failed to fetch lenders.'), {
      cause: error,
    });
  }
}

export async function createLender(lenderData) {
  try {
    const body = {
      ...lenderData,
      status: String(lenderData.status || 'ACTIVE').toUpperCase(),
    };
    const response = await axiosInstance.post('/lenders', body);
    const payload = response.data?.data ?? response.data;
    return normalizeLender(payload?.lender ?? payload);
  } catch (error) {
    throw new Error(extractErrorMessage(error, 'Failed to create lender.'), {
      cause: error,
    });
  }
}

export async function updateLender(id, lenderData) {
  try {
    const body = {
      ...lenderData,
      ...(lenderData.status
        ? { status: String(lenderData.status).toUpperCase() }
        : {}),
    };
    const response = await axiosInstance.put(`/lenders/${id}`, body);
    const payload = response.data?.data ?? response.data;
    return normalizeLender(payload?.lender ?? payload);
  } catch (error) {
    throw new Error(extractErrorMessage(error, 'Failed to update lender.'), {
      cause: error,
    });
  }
}

export async function deactivateLender(id) {
  try {
    const response = await axiosInstance.delete(`/lenders/${id}`);
    return response.data?.data ?? response.data;
  } catch (error) {
    const code = error?.response?.data?.code;
    const err = new Error(
      extractErrorMessage(error, 'Failed to deactivate lender.'),
      { cause: error }
    );
    if (code) err.code = code;
    throw err;
  }
}
