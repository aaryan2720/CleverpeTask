import axiosInstance from '../../../api/axiosInstance';

const ALL_MOCK_RECORDS = [
  { orderId: 'ORD-9042', customer: 'Aarav Sharma', merchant: 'TechZone Electronics', orderDate: 'Dec 09, 2026', period: 'today', orderAmount: 85000, platformFee: 1700, merchantSettlement: 83300, status: 'Completed', emiTenure: '6 Months No-Cost EMI' },
  { orderId: 'ORD-9041', customer: 'Priya Patel', merchant: 'Fashion Hub', orderDate: 'Dec 09, 2026', period: 'today', orderAmount: 32000, platformFee: 640, merchantSettlement: 31360, status: 'Pending', emiTenure: '3 Months No-Cost EMI' },
  { orderId: 'ORD-9038', customer: 'Aditya Verma', merchant: 'Digital World', orderDate: 'Dec 08, 2026', period: 'week', orderAmount: 112000, platformFee: 2240, merchantSettlement: 109760, status: 'Completed', emiTenure: '12 Months EMI' },
  { orderId: 'ORD-9035', customer: 'Ananya Deshmukh', merchant: 'Home Essentials', orderDate: 'Dec 07, 2026', period: 'week', orderAmount: 48500, platformFee: 970, merchantSettlement: 47530, status: 'Processing', emiTenure: '6 Months EMI' },
  { orderId: 'ORD-9031', customer: 'Rahul Mehta', merchant: 'Smart Retail', orderDate: 'Dec 06, 2026', period: 'week', orderAmount: 64000, platformFee: 1280, merchantSettlement: 62720, status: 'Completed', emiTenure: '3 Months No-Cost EMI' },
  { orderId: 'ORD-9029', customer: 'Sneha Kulkarni', merchant: 'TechZone Electronics', orderDate: 'Dec 05, 2026', period: 'week', orderAmount: 54000, platformFee: 1080, merchantSettlement: 52920, status: 'Pending', emiTenure: '6 Months No-Cost EMI' },
  { orderId: 'ORD-9026', customer: 'Ishita Chatterjee', merchant: 'Fashion Hub', orderDate: 'Dec 05, 2026', period: 'month', orderAmount: 19500, platformFee: 390, merchantSettlement: 19110, status: 'Failed', emiTenure: '15-Day Pay Later' },
  { orderId: 'ORD-9024', customer: 'Arjun Nair', merchant: 'Digital World', orderDate: 'Dec 04, 2026', period: 'month', orderAmount: 92000, platformFee: 1840, merchantSettlement: 90160, status: 'Completed', emiTenure: '9 Months EMI' },
  { orderId: 'ORD-9020', customer: 'Kavya Iyer', merchant: 'Fashion Hub', orderDate: 'Dec 03, 2026', period: 'month', orderAmount: 28000, platformFee: 560, merchantSettlement: 27440, status: 'Completed', emiTenure: '3 Months No-Cost EMI' },
  { orderId: 'ORD-9018', customer: 'Rohan Joshi', merchant: 'Home Essentials', orderDate: 'Dec 02, 2026', period: 'month', orderAmount: 49000, platformFee: 980, merchantSettlement: 48020, status: 'Pending', emiTenure: '6 Months EMI' },
  { orderId: 'ORD-9015', customer: 'Meera Krishnan', merchant: 'Smart Retail', orderDate: 'Dec 01, 2026', period: 'month', orderAmount: 58000, platformFee: 1160, merchantSettlement: 56840, status: 'Completed', emiTenure: '6 Months No-Cost EMI' },
  { orderId: 'ORD-9011', customer: 'Vikram Rao', merchant: 'TechZone Electronics', orderDate: 'Dec 01, 2026', period: 'month', orderAmount: 44000, platformFee: 880, merchantSettlement: 43120, status: 'Completed', emiTenure: '3 Months No-Cost EMI' },
];

export async function fetchSettlementReport(period = 'month') {
  try {
    const response = await axiosInstance.get(`/reports/settlements?period=${period}`);
    return response.data?.data ?? response.data;
  } catch {
    const filteredRecords =
      period === 'today'
        ? ALL_MOCK_RECORDS.filter((r) => r.period === 'today')
        : period === 'week'
        ? ALL_MOCK_RECORDS.filter((r) => r.period === 'today' || r.period === 'week')
        : ALL_MOCK_RECORDS;

    const totalOrderAmount = filteredRecords.reduce((sum, r) => sum + r.orderAmount, 0);
    const platformFee = filteredRecords.reduce((sum, r) => sum + r.platformFee, 0);
    const merchantSettlement = filteredRecords.reduce((sum, r) => sum + r.merchantSettlement, 0);
    const pendingSettlement = filteredRecords
      .filter((r) => r.status === 'Pending' || r.status === 'Processing')
      .reduce((sum, r) => sum + r.merchantSettlement, 0);

    return {
      summary: {
        totalOrderAmount,
        platformFee,
        merchantSettlement,
        pendingSettlement,
      },
      records: filteredRecords,
    };
  }
}