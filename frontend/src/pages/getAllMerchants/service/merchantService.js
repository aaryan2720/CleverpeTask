import axios from 'axios';
import axiosInstance from '../../../api/axiosInstance';

export const MERCHANT_CATEGORIES = [
  'Electronics',
  'Electric Vehicles',
  'Healthcare & Pharmacy',
  'Home & Furniture',
  'Eyewear & Retail',
  'Consumer Audio',
];

export const MERCHANT_CITIES = [
  'Mumbai',
  'Bengaluru',
  'Chennai',
  'Pune',
  'Gurugram',
  'New Delhi',
  'Hyderabad',
];

export const MERCHANT_STATUSES = ['Active', 'Inactive'];

export const INITIAL_MOCK_MERCHANTS = [
  {
    merchantId: 'MRC-1001',
    businessName: 'Croma Electronics',
    businessCategory: 'Electronics',
    ownerName: 'Rajesh Khanna',
    email: 'rajesh.khanna@croma.com',
    phone: '+91 98201 44510',
    city: 'Mumbai',
    businessAddress: 'Plot 14, Linking Road, Bandra West, Mumbai 400050',
    registrationDate: '2026-12-08',
    status: 'Active',
  },
  {
    merchantId: 'MRC-1002',
    businessName: 'Ather Energy',
    businessCategory: 'Electric Vehicles',
    ownerName: 'Meera Nair',
    email: 'meera.nair@atherenergy.com',
    phone: '+91 98450 22190',
    city: 'Bengaluru',
    businessAddress: '100 Feet Road, Indiranagar, Bengaluru 560038',
    registrationDate: '2026-12-05',
    status: 'Active',
  },
  {
    merchantId: 'MRC-1003',
    businessName: 'Apollo Pharmacy',
    businessCategory: 'Healthcare & Pharmacy',
    ownerName: 'Dr. Suresh Iyer',
    email: 'suresh.iyer@apollopharmacy.in',
    phone: '+91 98400 78321',
    city: 'Chennai',
    businessAddress: '21 Greams Lane, Thousand Lights, Chennai 600006',
    registrationDate: '2026-12-02',
    status: 'Active',
  },
  {
    merchantId: 'MRC-1004',
    businessName: 'Urban Ladder',
    businessCategory: 'Home & Furniture',
    ownerName: 'Kavita Joshi',
    email: 'kavita.joshi@urbanladder.com',
    phone: '+91 98112 66402',
    city: 'Bengaluru',
    businessAddress: 'HSR Layout Sector 2, 27th Main, Bengaluru 560102',
    registrationDate: '2026-11-26',
    status: 'Active',
  },
  {
    merchantId: 'MRC-1005',
    businessName: 'Lenskart India',
    businessCategory: 'Eyewear & Retail',
    ownerName: 'Vikram Malhotra',
    email: 'vikram.m@lenskart.in',
    phone: '+91 98180 33914',
    city: 'Gurugram',
    businessAddress: 'Vatika Mindscapes, Sector 27D, Gurugram 122003',
    registrationDate: '2026-11-18',
    status: 'Active',
  },
  {
    merchantId: 'MRC-1006',
    businessName: 'boAt Lifestyle',
    businessCategory: 'Consumer Audio',
    ownerName: 'Aman Verma',
    email: 'aman.verma@boat-lifestyle.com',
    phone: '+91 98204 51092',
    city: 'Mumbai',
    businessAddress: 'Marol Co-op Industrial Estate, Andheri East, Mumbai 400059',
    registrationDate: '2026-11-12',
    status: 'Active',
  },
  {
    merchantId: 'MRC-1007',
    businessName: 'Pepperfry Studio',
    businessCategory: 'Home & Furniture',
    ownerName: 'Neha Deshpande',
    email: 'neha.d@pepperfry.com',
    phone: '+91 98220 91234',
    city: 'Pune',
    businessAddress: 'Koregaon Park Annexe, Mundhwa Road, Pune 411036',
    registrationDate: '2026-10-29',
    status: 'Active',
  },
  {
    merchantId: 'MRC-1008',
    businessName: 'Wakefit Innovations',
    businessCategory: 'Home & Furniture',
    ownerName: 'Rohan Kulkarni',
    email: 'rohan.k@wakefit.co',
    phone: '+91 98801 77450',
    city: 'Bengaluru',
    businessAddress: 'Umiya Emporium, Hosur Main Road, Bengaluru 560029',
    registrationDate: '2026-10-18',
    status: 'Active',
  },
  {
    merchantId: 'MRC-1009',
    businessName: 'Reliance Digital',
    businessCategory: 'Electronics',
    ownerName: 'Siddharth Mehta',
    email: 'siddharth.m@reliancedigital.in',
    phone: '+91 98209 11223',
    city: 'Mumbai',
    businessAddress: 'Maker Chambers IV, Nariman Point, Mumbai 400021',
    registrationDate: '2026-09-22',
    status: 'Active',
  },
  {
    merchantId: 'MRC-1010',
    businessName: 'MedPlus Health',
    businessCategory: 'Healthcare & Pharmacy',
    ownerName: 'Anjali Reddy',
    email: 'anjali.reddy@medplusindia.com',
    phone: '+91 98490 66118',
    city: 'Hyderabad',
    businessAddress: 'Banjara Hills Road No. 12, Hyderabad 500034',
    registrationDate: '2026-08-14',
    status: 'Active',
  },
  {
    merchantId: 'MRC-1011',
    businessName: 'Titan EyePlus',
    businessCategory: 'Eyewear & Retail',
    ownerName: 'Karthik Subramanian',
    email: 'karthik.s@titan.co.in',
    phone: '+91 98452 88901',
    city: 'New Delhi',
    businessAddress: 'Connaught Place Block B, New Delhi 110001',
    registrationDate: '2026-06-30',
    status: 'Inactive',
  },
  {
    merchantId: 'MRC-1012',
    businessName: 'Ola Electric',
    businessCategory: 'Electric Vehicles',
    ownerName: 'Pooja Sharma',
    email: 'pooja.sharma@olaelectric.com',
    phone: '+91 98104 55219',
    city: 'Pune',
    businessAddress: 'Baner Pashan Link Road, Pune 411045',
    registrationDate: '2026-04-12',
    status: 'Active',
  },
];

let mockMerchantsStore = INITIAL_MOCK_MERCHANTS.map((item) => ({ ...item }));

function isBackendOffline(error) {
  return (
    axios.isAxiosError(error) &&
    (!error.response || error.code === 'ERR_NETWORK')
  );
}

function extractErrorMessage(error, fallbackMessage) {
  return (
    error?.response?.data?.message ||
    error?.response?.data?.error ||
    error?.message ||
    fallbackMessage
  );
}

function generateNextMerchantId() {
  const maxNum = mockMerchantsStore.reduce((max, item) => {
    const parsed = Number.parseInt(
      String(item.merchantId || '').replace(/\D+/g, ''),
      10
    );
    return Number.isNaN(parsed) ? max : Math.max(max, parsed);
  }, 1000);
  return `MRC-${maxNum + 1}`;
}

export async function getAllMerchants(params = {}) {
  try {
    const response = await axiosInstance.get('/merchants', { params });
    const payload = response.data?.data ?? response.data;
    if (Array.isArray(payload)) {
      return payload;
    }
    if (Array.isArray(payload?.merchants)) {
      return payload.merchants;
    }
    return mockMerchantsStore.map((item) => ({ ...item }));
  } catch (error) {
    if (isBackendOffline(error)) {
      return mockMerchantsStore.map((item) => ({ ...item }));
    }
    throw new Error(extractErrorMessage(error, 'Failed to fetch merchants.'), {
      cause: error,
    });
  }
}

export async function getMerchantById(id) {
  try {
    const response = await axiosInstance.get(`/merchants/${id}`);
    const payload = response.data?.data ?? response.data;
    if (payload?.merchantId || payload?.businessName) {
      return payload;
    }
    const found = mockMerchantsStore.find(
      (item) => item.merchantId === id || item._id === id
    );
    if (!found) {
      throw new Error('Merchant not found.');
    }
    return { ...found };
  } catch (error) {
    if (isBackendOffline(error)) {
      const found = mockMerchantsStore.find(
        (item) => item.merchantId === id || item._id === id
      );
      if (!found) {
        throw new Error('Merchant not found.', { cause: error });
      }
      return { ...found };
    }
    throw new Error(
      extractErrorMessage(error, 'Failed to fetch merchant details.'),
      { cause: error }
    );
  }
}

export async function createMerchant(merchantData) {
  try {
    const response = await axiosInstance.post('/merchants', merchantData);
    return response.data?.data ?? response.data;
  } catch (error) {
    if (isBackendOffline(error)) {
      const newMerchant = {
        merchantId: generateNextMerchantId(),
        businessName: merchantData.businessName?.trim() || '',
        businessCategory:
          merchantData.businessCategory || MERCHANT_CATEGORIES[0],
        ownerName: merchantData.ownerName?.trim() || '',
        email: merchantData.email?.trim() || '',
        phone: merchantData.phone?.trim() || '',
        city: merchantData.city || MERCHANT_CITIES[0],
        businessAddress: merchantData.businessAddress?.trim() || '',
        registrationDate:
          merchantData.registrationDate ||
          new Date().toISOString().slice(0, 10),
        status: merchantData.status || 'Active',
      };
      mockMerchantsStore = [newMerchant, ...mockMerchantsStore];
      return { ...newMerchant };
    }
    throw new Error(
      extractErrorMessage(error, 'Failed to create merchant.'),
      { cause: error }
    );
  }
}

export async function updateMerchant(id, merchantData) {
  try {
    const response = await axiosInstance.put(`/merchants/${id}`, merchantData);
    return response.data?.data ?? response.data;
  } catch (error) {
    if (isBackendOffline(error)) {
      const index = mockMerchantsStore.findIndex(
        (item) => item.merchantId === id || item._id === id
      );
      if (index === -1) {
        throw new Error('Merchant not found.', { cause: error });
      }
      const updated = {
        ...mockMerchantsStore[index],
        ...merchantData,
        merchantId: mockMerchantsStore[index].merchantId,
      };
      mockMerchantsStore = mockMerchantsStore.map((item, idx) =>
        idx === index ? updated : item
      );
      return { ...updated };
    }
    throw new Error(
      extractErrorMessage(error, 'Failed to update merchant.'),
      { cause: error }
    );
  }
}

export async function deleteMerchant(id) {
  try {
    const response = await axiosInstance.delete(`/merchants/${id}`);
    return response.data?.data ?? response.data;
  } catch (error) {
    if (isBackendOffline(error)) {
      const exists = mockMerchantsStore.some(
        (item) => item.merchantId === id || item._id === id
      );
      if (!exists) {
        throw new Error('Merchant not found.', { cause: error });
      }
      mockMerchantsStore = mockMerchantsStore.filter(
        (item) => item.merchantId !== id && item._id !== id
      );
      return { deleted: true, merchantId: id };
    }
    throw new Error(
      extractErrorMessage(error, 'Failed to delete merchant.'),
      { cause: error }
    );
  }
}
