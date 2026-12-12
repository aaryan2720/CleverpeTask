import axiosInstance from '../../../api/axiosInstance';

/**
 * Fetches settlement calculation overview and paginated settlement records
 * using structured `{ startDate, endDate }` (`YYYY-MM-DD`).
 */
export async function fetchSettlementReport({
  startDate = null,
  endDate = null,
  search = '',
  page = 1,
  limit = 10,
} = {}) {
  const dateParams = {};
  if (startDate) dateParams.startDate = startDate;
  if (endDate) dateParams.endDate = endDate;

  const listParams = {
    ...dateParams,
    page,
    limit,
    sortBy: 'orderDate',
    sortOrder: 'desc',
  };
  if (search.trim()) {
    listParams.search = search.trim();
  }

  const [overviewRes, settlementsRes] = await Promise.all([
    axiosInstance.get('/reports/overview', { params: dateParams }),
    axiosInstance.get('/reports/settlements', { params: listParams }),
  ]);

  const overviewData = overviewRes.data?.data ?? overviewRes.data ?? {};
  const settlementsPayload = settlementsRes.data?.data ?? settlementsRes.data ?? [];
  const rawRecords = Array.isArray(settlementsPayload)
    ? settlementsPayload
    : Array.isArray(settlementsPayload?.records)
      ? settlementsPayload.records
      : [];
  const pagination = settlementsRes.data?.pagination ?? settlementsPayload?.pagination ?? {};

  return {
    overview: {
      totalOrderAmount: overviewData.totalOrderAmount || 0,
      processingFee: overviewData.processingFee || 0,
      merchantSettlementAmount: overviewData.merchantSettlementAmount || 0,
      pendingSettlementAmount: overviewData.pendingSettlementAmount || 0,
    },
    records: rawRecords.map((r) => ({
      id: r.orderId || r.id,
      orderId: r.orderId,
      customerName: r.customerName,
      merchantName: r.merchantName,
      orderDate: r.orderDate,
      orderAmount: r.orderAmount,
      settlementAmount: r.settlementAmount,
      settlementStatus: r.settlementStatusLabel || r.settlementStatus,
    })),
    totalItems: pagination.totalRecords ?? pagination.total ?? rawRecords.length,
  };
}

export async function downloadSettlementExcel({
  startDate = null,
  endDate = null,
  search = '',
  periodLabel = 'report',
} = {}) {
  const params = {};
  if (startDate) params.startDate = startDate;
  if (endDate) params.endDate = endDate;
  if (search.trim()) params.search = search.trim();

  const response = await axiosInstance.get('/reports/export', {
    params,
    responseType: 'blob',
  });

  const blob = new Blob([response.data], {
    type:
      response.headers['content-type'] ||
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `cleverpe-settlements-${periodLabel.toLowerCase().replace(/\s+/g, '-')}.xlsx`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
