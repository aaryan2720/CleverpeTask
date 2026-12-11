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

export const INITIAL_MOCK_MERCHANTS = [
  {
    merchantId: 'MER-00125',
    businessName: 'Croma Electronics',
    businessCategory: 'Electronics',
    ownerName: 'Vikram Deshmukh',
    email: 'vikram.deshmukh@croma.com',
    phone: '+91 98201 44510',
    city: 'Mumbai',
    businessAddress: 'Plot 14, Linking Road, Bandra West, Mumbai 400050',
    registrationDate: '2026-12-08',
    status: 'Active',
  },
  {
    merchantId: 'MER-00124',
    businessName: 'Ather Energy',
    businessCategory: 'Electric Vehicles',
    ownerName: 'Ananya Krishnan',
    email: 'ananya.krishnan@atherenergy.com',
    phone: '+91 98450 22190',
    city: 'Bengaluru',
    businessAddress: '100 Feet Road, Indiranagar, Bengaluru 560038',
    registrationDate: '2026-12-06',
    status: 'Active',
  },
  {
    merchantId: 'MER-00123',
    businessName: 'Apollo Pharmacy',
    businessCategory: 'Healthcare & Pharmacy',
    ownerName: 'Rajesh Sundaram',
    email: 'rajesh.s@apollopharmacy.in',
    phone: '+91 98400 78321',
    city: 'Chennai',
    businessAddress: '21 Greams Lane, Thousand Lights, Chennai 600006',
    registrationDate: '2026-12-04',
    status: 'Active',
  },
  {
    merchantId: 'MER-00122',
    businessName: 'Urban Ladder',
    businessCategory: 'Home & Furniture',
    ownerName: 'Meera Nair',
    email: 'meera.nair@urbanladder.com',
    phone: '+91 98112 66402',
    city: 'Pune',
    businessAddress: 'Koregaon Park Lane 7, Pune 411001',
    registrationDate: '2026-12-01',
    status: 'Active',
  },
  {
    merchantId: 'MER-00121',
    businessName: 'Lenskart India',
    businessCategory: 'Eyewear & Retail',
    ownerName: 'Karan Malhotra',
    email: 'karan.malhotra@lenskart.in',
    phone: '+91 98180 33914',
    city: 'Gurugram',
    businessAddress: 'Vatika Mindscapes, Sector 27D, Gurugram 122003',
    registrationDate: '2026-11-28',
    status: 'Active',
  },
  {
    merchantId: 'MER-00120',
    businessName: 'boAt Lifestyle',
    businessCategory: 'Consumer Audio',
    ownerName: 'Rhea Kapoor',
    email: 'rhea.kapoor@boat-lifestyle.com',
    phone: '+91 98204 51092',
    city: 'New Delhi',
    businessAddress: 'Connaught Place Outer Circle, New Delhi 110001',
    registrationDate: '2026-11-22',
    status: 'Active',
  },
  {
    merchantId: 'MER-00119',
    businessName: 'Pepperfry Studio',
    businessCategory: 'Home & Furniture',
    ownerName: 'Siddharth Rao',
    email: 'siddharth.rao@pepperfry.com',
    phone: '+91 98490 91234',
    city: 'Hyderabad',
    businessAddress: 'Jubilee Hills Road No. 36, Hyderabad 500033',
    registrationDate: '2026-11-15',
    status: 'Inactive',
  },
  {
    merchantId: 'MER-00118',
    businessName: 'Wakefit Innovations',
    businessCategory: 'Home & Furniture',
    ownerName: 'Neha Kulkarni',
    email: 'neha.kulkarni@wakefit.co',
    phone: '+91 98801 77450',
    city: 'Bengaluru',
    businessAddress: 'Umiya Emporium, Hosur Main Road, Bengaluru 560029',
    registrationDate: '2026-11-09',
    status: 'Active',
  },
  {
    merchantId: 'MER-00117',
    businessName: 'Reliance Digital',
    businessCategory: 'Electronics',
    ownerName: 'Siddharth Mehta',
    email: 'siddharth.m@reliancedigital.in',
    phone: '+91 98209 11223',
    city: 'Mumbai',
    businessAddress: 'Maker Chambers IV, Nariman Point, Mumbai 400021',
    registrationDate: '2026-10-22',
    status: 'Active',
  },
  {
    merchantId: 'MER-00116',
    businessName: 'MedPlus Health',
    businessCategory: 'Healthcare & Pharmacy',
    ownerName: 'Anjali Reddy',
    email: 'anjali.reddy@medplusindia.com',
    phone: '+91 98490 66118',
    city: 'Hyderabad',
    businessAddress: 'Banjara Hills Road No. 12, Hyderabad 500034',
    registrationDate: '2026-09-14',
    status: 'Active',
  },
  {
    merchantId: 'MER-00115',
    businessName: 'Titan EyePlus',
    businessCategory: 'Eyewear & Retail',
    ownerName: 'Karthik Subramanian',
    email: 'karthik.s@titan.co.in',
    phone: '+91 98452 88901',
    city: 'New Delhi',
    businessAddress: 'South Extension Part II, New Delhi 110049',
    registrationDate: '2026-08-30',
    status: 'Inactive',
  },
  {
    merchantId: 'MER-00114',
    businessName: 'Ola Electric',
    businessCategory: 'Electric Vehicles',
    ownerName: 'Pooja Sharma',
    email: 'pooja.sharma@olaelectric.com',
    phone: '+91 98104 55219',
    city: 'Pune',
    businessAddress: 'Baner Pashan Link Road, Pune 411045',
    registrationDate: '2026-06-12',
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

function extractError(error, fallback) {
  return (
    error?.response?.data?.message ||
    error?.response?.data?.error ||
    error?.message ||
    fallback
  );
}

function nextMerchantId() {
  const maxNum = mockMerchantsStore.reduce((max, item) => {
    const parsed = Number.parseInt(
      String(item.merchantId || '').replace(/\D+/g, ''),
      10
    );
    return Number.isNaN(parsed) ? max : Math.max(max, parsed);
  }, 125);
  return `MER-${String(maxNum + 1).padStart(5, '0')}`;
}

export async function getAllMerchants(params = {}) {
  try {
    const response = await axiosInstance.get('/merchants', { params });
    const payload = response.data?.data ?? response.data;
    if (Array.isArray(payload)) return payload;
    if (Array.isArray(payload?.merchants)) return payload.merchants;
    return mockMerchantsStore.map((item) => ({ ...item }));
  } catch (error) {
    if (isBackendOffline(error)) {
      return mockMerchantsStore.map((item) => ({ ...item }));
    }
    throw new Error(extractError(error, 'Failed to fetch merchants.'), {
      cause: error,
    });
  }
}

export async function getMerchantById(id) {
  try {
    const response = await axiosInstance.get(`/merchants/${id}`);
    const payload = response.data?.data ?? response.data;
    if (payload?.merchantId || payload?.businessName) return payload;
    const found = mockMerchantsStore.find(
      (item) => item.merchantId === id || item._id === id
    );
    if (!found) throw new Error('Merchant not found.');
    return { ...found };
  } catch (error) {
    if (isBackendOffline(error)) {
      const found = mockMerchantsStore.find(
        (item) => item.merchantId === id || item._id === id
      );
      if (!found) throw new Error('Merchant not found.', { cause: error });
      return { ...found };
    }
    throw new Error(extractError(error, 'Failed to fetch merchant details.'), {
      cause: error,
    });
  }
}

export async function createMerchant(merchantData) {
  try {
    const response = await axiosInstance.post('/merchants', merchantData);
    return response.data?.data ?? response.data;
  } catch (error) {
    if (isBackendOffline(error)) {
      const newMerchant = {
        merchantId: nextMerchantId(),
        businessName: merchantData.businessName?.trim() || '',
        businessCategory: merchantData.businessCategory || MERCHANT_CATEGORIES[0],
        ownerName: merchantData.ownerName?.trim() || '',
        email: merchantData.email?.trim() || '',
        phone: merchantData.phone?.trim() || '',
        city: merchantData.city?.trim() || MERCHANT_CITIES[0],
        businessAddress: merchantData.businessAddress?.trim() || '',
        registrationDate: new Date().toISOString().slice(0, 10),
        status: merchantData.status || 'Active',
      };
      mockMerchantsStore = [newMerchant, ...mockMerchantsStore];
      return { ...newMerchant };
    }
    throw new Error(extractError(error, 'Failed to create merchant.'), {
      cause: error,
    });
  }
}

export async function updateMerchant(id, merchantData) {
  try {
    const response = await axiosInstance.put(`/merchants/${id}`, merchantData);
    return response.data?.data ?? response.data;
  } catch (error) {
    if (isBackendOffline(error)) {
      const idx = mockMerchantsStore.findIndex(
        (item) => item.merchantId === id || item._id === id
      );
      if (idx === -1) throw new Error('Merchant not found.', { cause: error });
      const updated = {
        ...mockMerchantsStore[idx],
        ...merchantData,
        merchantId: mockMerchantsStore[idx].merchantId,
      };
      mockMerchantsStore = mockMerchantsStore.map((item, i) =>
        i === idx ? updated : item
      );
      return { ...updated };
    }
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
    if (isBackendOffline(error)) {
      const exists = mockMerchantsStore.some(
        (item) => item.merchantId === id || item._id === id
      );
      if (!exists) throw new Error('Merchant not found.', { cause: error });
      mockMerchantsStore = mockMerchantsStore.filter(
        (item) => item.merchantId !== id && item._id !== id
      );
      return { deleted: true, merchantId: id };
    }
    throw new Error(extractError(error, 'Failed to delete merchant.'), {
      cause: error,
    });
  }
}
