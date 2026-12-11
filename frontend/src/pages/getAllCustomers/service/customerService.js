import axios from 'axios';
import axiosInstance from '../../../api/axiosInstance';

export const CUSTOMER_CITIES = [
  'Pune',
  'Ahmedabad',
  'New Delhi',
  'Jaipur',
  'Kolkata',
  'Mumbai',
  'Bengaluru',
  'Hyderabad',
  'Chennai',
  'Surat',
];

const INITIAL_MOCK_CUSTOMERS = [
  {
    customerId: 'CUST-1042',
    fullName: 'Aarav Sharma',
    email: 'aarav.sharma@example.com',
    phone: '+91 98201 44120',
    city: 'Pune',
    address: '24, Baner Road, Pune, Maharashtra',
    registrationDate: '2026-12-09',
    totalOrders: 14,
    status: 'Active',
    creditLimit: { approved: 150000, used: 42990, available: 107010 },
    orderHistory: [
      { orderId: '#CP-89421', merchant: 'Croma Electronics', date: 'Dec 08, 2026', amount: 42990, status: 'Completed' },
      { orderId: '#CP-89104', merchant: 'Urban Ladder', date: 'Nov 22, 2026', amount: 28500, status: 'Completed' },
    ],
  },
  {
    customerId: 'CUST-1041',
    fullName: 'Priya Patel',
    email: 'priya.patel@example.com',
    phone: '+91 98980 21345',
    city: 'Ahmedabad',
    address: '12, CG Road, Navrangpura, Ahmedabad, Gujarat',
    registrationDate: '2026-12-06',
    totalOrders: 9,
    status: 'Active',
    creditLimit: { approved: 120000, used: 18450, available: 101550 },
    orderHistory: [
      { orderId: '#CP-89420', merchant: 'Apollo Pharmacy', date: 'Dec 08, 2026', amount: 18450, status: 'Processing' },
      { orderId: '#CP-89012', merchant: 'Lenskart India', date: 'Nov 14, 2026', amount: 6400, status: 'Completed' },
    ],
  },
  {
    customerId: 'CUST-1040',
    fullName: 'Aditya Verma',
    email: 'aditya.verma@example.com',
    phone: '+91 98112 77340',
    city: 'New Delhi',
    address: 'B-18, Greater Kailash I, New Delhi',
    registrationDate: '2026-12-04',
    totalOrders: 21,
    status: 'Active',
    creditLimit: { approved: 250000, used: 114000, available: 136000 },
    orderHistory: [
      { orderId: '#CP-89419', merchant: 'Ather Energy', date: 'Dec 07, 2026', amount: 114000, status: 'Pending' },
      { orderId: '#CP-88990', merchant: 'Croma Electronics', date: 'Nov 19, 2026', amount: 54900, status: 'Completed' },
    ],
  },
  {
    customerId: 'CUST-1039',
    fullName: 'Rohan Malhotra',
    email: 'rohan.malhotra@example.com',
    phone: '+91 98290 34118',
    city: 'Jaipur',
    address: '45, MI Road, Panch Batti, Jaipur, Rajasthan',
    registrationDate: '2026-12-02',
    totalOrders: 8,
    status: 'Active',
    creditLimit: { approved: 100000, used: 24600, available: 75400 },
    orderHistory: [
      { orderId: '#CP-89310', merchant: 'boAt Lifestyle', date: 'Dec 01, 2026', amount: 8999, status: 'Completed' },
    ],
  },
  {
    customerId: 'CUST-1038',
    fullName: 'Ishita Chatterjee',
    email: 'ishita.chatterjee@example.com',
    phone: '+91 98301 77429',
    city: 'Kolkata',
    address: '19, Park Street, Kolkata, West Bengal',
    registrationDate: '2026-12-01',
    totalOrders: 0,
    status: 'Active',
    creditLimit: { approved: 80000, used: 0, available: 80000 },
    orderHistory: [],
  },
  {
    customerId: 'CUST-1037',
    fullName: 'Ananya Deshmukh',
    email: 'ananya.deshmukh@example.com',
    phone: '+91 97654 88102',
    city: 'Mumbai',
    address: '302, Pali Hill, Bandra West, Mumbai, Maharashtra',
    registrationDate: '2026-11-28',
    totalOrders: 6,
    status: 'Active',
    creditLimit: { approved: 140000, used: 24600, available: 115400 },
    orderHistory: [
      { orderId: '#CP-89416', merchant: 'PolicyBazaar Partner', date: 'Dec 06, 2026', amount: 24600, status: 'Completed' },
    ],
  },
  {
    customerId: 'CUST-1036',
    fullName: 'Rahul Mehta',
    email: 'rahul.mehta@example.com',
    phone: '+91 99001 65210',
    city: 'Bengaluru',
    address: '88, 12th Main, Indiranagar, Bengaluru, Karnataka',
    registrationDate: '2026-11-21',
    totalOrders: 17,
    status: 'Active',
    creditLimit: { approved: 200000, used: 62000, available: 138000 },
    orderHistory: [
      { orderId: '#CP-89205', merchant: 'Wakefit Innovations', date: 'Nov 29, 2026', amount: 34500, status: 'Completed' },
    ],
  },
  {
    customerId: 'CUST-1035',
    fullName: 'Vikramaditya Rao',
    email: 'vikram.rao@example.com',
    phone: '+91 98490 55094',
    city: 'Hyderabad',
    address: 'Road No. 12, Banjara Hills, Hyderabad, Telangana',
    registrationDate: '2026-11-18',
    totalOrders: 11,
    status: 'Active',
    creditLimit: { approved: 180000, used: 48000, available: 132000 },
    orderHistory: [
      { orderId: '#CP-89180', merchant: 'MedPlus Health', date: 'Nov 24, 2026', amount: 12400, status: 'Completed' },
    ],
  },
  {
    customerId: 'CUST-1034',
    fullName: 'Sneha Kulkarni',
    email: 'sneha.kulkarni@example.com',
    phone: '+91 98220 18334',
    city: 'Pune',
    address: '7, Koregaon Park, Pune, Maharashtra',
    registrationDate: '2026-11-15',
    totalOrders: 4,
    status: 'Inactive',
    creditLimit: { approved: 90000, used: 31200, available: 58800 },
    orderHistory: [
      { orderId: '#CP-89418', merchant: 'Urban Ladder', date: 'Dec 07, 2026', amount: 31200, status: 'Completed' },
    ],
  },
  {
    customerId: 'CUST-1033',
    fullName: 'Arjun Nair',
    email: 'arjun.nair@example.com',
    phone: '+91 98400 90451',
    city: 'Chennai',
    address: '14, Khader Nawaz Khan Road, Chennai, Tamil Nadu',
    registrationDate: '2026-11-09',
    totalOrders: 12,
    status: 'Active',
    creditLimit: { approved: 160000, used: 38900, available: 121100 },
    orderHistory: [
      { orderId: '#CP-89045', merchant: 'Apollo Pharmacy', date: 'Nov 20, 2026', amount: 14200, status: 'Completed' },
    ],
  },
  {
    customerId: 'CUST-1032',
    fullName: 'Kabir Malhotra',
    email: 'kabir.malhotra@example.com',
    phone: '+91 98180 11220',
    city: 'New Delhi',
    address: 'D-42, Defence Colony, New Delhi',
    registrationDate: '2026-10-28',
    totalOrders: 5,
    status: 'Active',
    creditLimit: { approved: 110000, used: 7800, available: 102200 },
    orderHistory: [
      { orderId: '#CP-89417', merchant: 'Lenskart India', date: 'Dec 06, 2026', amount: 7800, status: 'Cancelled' },
    ],
  },
  {
    customerId: 'CUST-1031',
    fullName: 'Meera Krishnan',
    email: 'meera.krishnan@example.com',
    phone: '+91 98451 33490',
    city: 'Bengaluru',
    address: '5th Block, Koramangala, Bengaluru, Karnataka',
    registrationDate: '2026-10-19',
    totalOrders: 16,
    status: 'Active',
    creditLimit: { approved: 210000, used: 74000, available: 136000 },
    orderHistory: [
      { orderId: '#CP-88812', merchant: 'Croma Electronics', date: 'Oct 30, 2026', amount: 74000, status: 'Completed' },
    ],
  },
  {
    customerId: 'CUST-1030',
    fullName: 'Devansh Joshi',
    email: 'devansh.joshi@example.com',
    phone: '+91 98250 44810',
    city: 'Surat',
    address: 'Ghod Dod Road, Athwa, Surat, Gujarat',
    registrationDate: '2026-10-11',
    totalOrders: 0,
    status: 'Inactive',
    creditLimit: { approved: 75000, used: 0, available: 75000 },
    orderHistory: [],
  },
  {
    customerId: 'CUST-1029',
    fullName: 'Nandini Iyer',
    email: 'nandini.iyer@example.com',
    phone: '+91 98402 61209',
    city: 'Chennai',
    address: '28, Adyar Boat Club Road, Chennai, Tamil Nadu',
    registrationDate: '2026-09-24',
    totalOrders: 7,
    status: 'Active',
    creditLimit: { approved: 130000, used: 29500, available: 100500 },
    orderHistory: [
      { orderId: '#CP-88640', merchant: 'Pepperfry Studio', date: 'Oct 12, 2026', amount: 29500, status: 'Completed' },
    ],
  },
  {
    customerId: 'CUST-1028',
    fullName: 'Siddharth Kapoor',
    email: 'siddharth.kapoor@example.com',
    phone: '+91 98205 99140',
    city: 'Mumbai',
    address: '701, Hiranandani Gardens, Powai, Mumbai, Maharashtra',
    registrationDate: '2026-09-08',
    totalOrders: 0,
    status: 'Active',
    creditLimit: { approved: 100000, used: 0, available: 100000 },
    orderHistory: [],
  },
];

let mockCustomersStore = INITIAL_MOCK_CUSTOMERS.map((item) => ({ ...item }));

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

function generateNextCustomerId() {
  const maxNum = mockCustomersStore.reduce((max, item) => {
    const parsed = Number.parseInt(
      String(item.customerId || '').replace(/\D+/g, ''),
      10
    );
    return Number.isNaN(parsed) ? max : Math.max(max, parsed);
  }, 1042);
  return `CUST-${maxNum + 1}`;
}

export async function getAllCustomers(params = {}) {
  try {
    const response = await axiosInstance.get('/customers', { params });
    const payload = response.data?.data ?? response.data;
    if (Array.isArray(payload)) return payload;
    if (Array.isArray(payload?.customers)) return payload.customers;
    return mockCustomersStore.map((item) => ({ ...item }));
  } catch (error) {
    if (isBackendOffline(error)) {
      return mockCustomersStore.map((item) => ({ ...item }));
    }
    throw new Error(extractError(error, 'Failed to fetch customers.'), {
      cause: error,
    });
  }
}

export async function createCustomer(customerData) {
  try {
    const response = await axiosInstance.post('/customers', customerData);
    return response.data?.data ?? response.data;
  } catch (error) {
    if (isBackendOffline(error)) {
      const newCustomer = {
        customerId: generateNextCustomerId(),
        fullName: customerData.fullName?.trim() || '',
        email: customerData.email?.trim() || '',
        phone: customerData.phone?.trim() || '',
        city: customerData.city?.trim() || 'Pune',
        address: customerData.address?.trim() || '',
        registrationDate: new Date().toISOString().slice(0, 10),
        totalOrders: 0,
        status: customerData.status || 'Active',
        creditLimit: { approved: 100000, used: 0, available: 100000 },
        orderHistory: [],
      };
      mockCustomersStore = [newCustomer, ...mockCustomersStore];
      return { ...newCustomer };
    }
    throw new Error(extractError(error, 'Failed to create customer.'), {
      cause: error,
    });
  }
}

export async function updateCustomer(id, customerData) {
  try {
    const response = await axiosInstance.put(`/customers/${id}`, customerData);
    return response.data?.data ?? response.data;
  } catch (error) {
    if (isBackendOffline(error)) {
      const idx = mockCustomersStore.findIndex(
        (item) => item.customerId === id || item._id === id
      );
      if (idx === -1) {
        throw new Error('Customer not found.', { cause: error });
      }
      const updated = {
        ...mockCustomersStore[idx],
        ...customerData,
        customerId: mockCustomersStore[idx].customerId,
      };
      mockCustomersStore = mockCustomersStore.map((item, i) =>
        i === idx ? updated : item
      );
      return { ...updated };
    }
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
    if (isBackendOffline(error)) {
      const exists = mockCustomersStore.some(
        (item) => item.customerId === id || item._id === id
      );
      if (!exists) {
        throw new Error('Customer not found.', { cause: error });
      }
      mockCustomersStore = mockCustomersStore.filter(
        (item) => item.customerId !== id && item._id !== id
      );
      return { deleted: true, customerId: id };
    }
    throw new Error(extractError(error, 'Failed to delete customer.'), {
      cause: error,
    });
  }
}
