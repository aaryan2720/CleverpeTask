import axios from 'axios';
import axiosInstance from '../../../api/axiosInstance';

const INITIAL_MOCK_LENDERS = [
  {
    lenderId: 'LND-1042',
    lenderCode: 'BAJAJ-FIN-01',
    lenderName: 'Bajaj Finserv',
    email: 'partners@bajajfinserv.in',
    phone: '+91 20 7112 4500',
    associatedOrders: 24,
    totalOrderValue: 1865000,
    paidOrders: 20,
    pendingOrders: 3,
    failedOrders: 1,
    activeSettlements: 3,
    status: 'Active',
  },
  {
    lenderId: 'LND-1018',
    lenderCode: 'HDFC-CF-02',
    lenderName: 'HDFC Bank Consumer Finance',
    email: 'emi-desk@hdfcbank.com',
    phone: '+91 22 6160 6161',
    associatedOrders: 19,
    totalOrderValue: 1482000,
    paidOrders: 16,
    pendingOrders: 2,
    failedOrders: 1,
    activeSettlements: 2,
    status: 'Active',
  },
  {
    lenderId: 'LND-1029',
    lenderCode: 'ZEST-BNPL-03',
    lenderName: 'ZestMoney',
    email: 'merchants@zestmoney.in',
    phone: '+91 80 4568 2100',
    associatedOrders: 14,
    totalOrderValue: 894500,
    paidOrders: 12,
    pendingOrders: 2,
    failedOrders: 0,
    activeSettlements: 2,
    status: 'Active',
  },
  {
    lenderId: 'LND-1051',
    lenderCode: 'AXIO-CF-04',
    lenderName: 'Axio (CapFloat)',
    email: 'settlements@axio.co.in',
    phone: '+91 80 6807 5001',
    associatedOrders: 11,
    totalOrderValue: 678000,
    paidOrders: 10,
    pendingOrders: 1,
    failedOrders: 0,
    activeSettlements: 1,
    status: 'Active',
  },
  {
    lenderId: 'LND-1033',
    lenderCode: 'IDFC-FB-05',
    lenderName: 'IDFC First Bank',
    email: 'consumer.emi@idfcfirstbank.com',
    phone: '+91 22 4124 1600',
    associatedOrders: 10,
    totalOrderValue: 592000,
    paidOrders: 9,
    pendingOrders: 0,
    failedOrders: 1,
    activeSettlements: 0,
    status: 'Active',
  },
  {
    lenderId: 'LND-1064',
    lenderCode: 'KOTAK-MB-06',
    lenderName: 'Kotak Mahindra Bank',
    email: 'lenderops@kotak.com',
    phone: '+91 22 6600 6022',
    associatedOrders: 6,
    totalOrderValue: 331000,
    paidOrders: 5,
    pendingOrders: 0,
    failedOrders: 1,
    activeSettlements: 0,
    status: 'Inactive',
  },
];

let mockLendersStore = INITIAL_MOCK_LENDERS.map((item) => ({ ...item }));

function isBackendOffline(error) {
  return (
    axios.isAxiosError(error) &&
    (!error.response || error.code === 'ERR_NETWORK')
  );
}

function extractErrorMessage(error, fallback) {
  return (
    error?.response?.data?.message ||
    error?.response?.data?.error ||
    error?.message ||
    fallback
  );
}

function nextLenderId() {
  const maxNum = mockLendersStore.reduce((max, item) => {
    const parsed = Number.parseInt(
      String(item.lenderId || '').replace(/\D+/g, ''),
      10
    );
    return Number.isNaN(parsed) ? max : Math.max(max, parsed);
  }, 1064);
  return `LND-${maxNum + 1}`;
}

export async function getAllLenders(params = {}) {
  try {
    const response = await axiosInstance.get('/lenders', { params });
    const payload = response.data?.data ?? response.data;
    if (Array.isArray(payload)) return payload;
    if (Array.isArray(payload?.lenders)) return payload.lenders;
    return mockLendersStore.map((item) => ({ ...item }));
  } catch (error) {
    if (isBackendOffline(error)) {
      return mockLendersStore.map((item) => ({ ...item }));
    }
    throw new Error(extractErrorMessage(error, 'Failed to fetch lenders.'), {
      cause: error,
    });
  }
}

export async function createLender(lenderData) {
  try {
    const response = await axiosInstance.post('/lenders', lenderData);
    return response.data?.data ?? response.data;
  } catch (error) {
    if (isBackendOffline(error)) {
      const newLender = {
        lenderId: nextLenderId(),
        lenderName: lenderData.lenderName?.trim() || '',
        lenderCode: lenderData.lenderCode?.trim().toUpperCase() || '',
        email: lenderData.email?.trim() || '',
        phone: lenderData.phone?.trim() || '',
        associatedOrders: 0,
        totalOrderValue: 0,
        paidOrders: 0,
        pendingOrders: 0,
        failedOrders: 0,
        activeSettlements: 0,
        status: 'Active',
      };
      mockLendersStore = [newLender, ...mockLendersStore];
      return { ...newLender };
    }
    throw new Error(extractErrorMessage(error, 'Failed to create lender.'), {
      cause: error,
    });
  }
}

export async function updateLender(id, lenderData) {
  try {
    const response = await axiosInstance.put(`/lenders/${id}`, lenderData);
    return response.data?.data ?? response.data;
  } catch (error) {
    if (isBackendOffline(error)) {
      const idx = mockLendersStore.findIndex(
        (item) => item.lenderId === id || item._id === id
      );
      if (idx === -1) throw new Error('Lender not found.', { cause: error });
      const updated = {
        ...mockLendersStore[idx],
        ...lenderData,
        lenderId: mockLendersStore[idx].lenderId,
      };
      mockLendersStore = mockLendersStore.map((item, i) =>
        i === idx ? updated : item
      );
      return { ...updated };
    }
    throw new Error(extractErrorMessage(error, 'Failed to update lender.'), {
      cause: error,
    });
  }
}

export async function deactivateLender(id) {
  try {
    const response = await axiosInstance.patch(`/lenders/${id}/deactivate`);
    return response.data?.data ?? response.data;
  } catch (error) {
    if (isBackendOffline(error)) {
      const idx = mockLendersStore.findIndex(
        (item) => item.lenderId === id || item._id === id
      );
      if (idx === -1) throw new Error('Lender not found.', { cause: error });

      const target = mockLendersStore[idx];
      if ((target.activeSettlements || 0) > 0) {
        const err = new Error(
          `${target.lenderName} has ${target.activeSettlements} active settlement(s) pending clearance.`
        );
        err.code = 'ERR_LENDER_ACTIVE_SETTLEMENTS';
        throw err;
      }

      const updated = { ...target, status: 'Inactive' };
      mockLendersStore = mockLendersStore.map((item, i) =>
        i === idx ? updated : item
      );
      return { ...updated };
    }

    const code = error?.response?.data?.code;
    const err = new Error(
      extractErrorMessage(error, 'Failed to deactivate lender.'),
      { cause: error }
    );
    if (code) err.code = code;
    throw err;
  }
}
