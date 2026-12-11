export function formatINR(amount) {
  if (amount == null || Number.isNaN(Number(amount))) return '₹0';
  return `₹${Number(amount).toLocaleString('en-IN')}`;
}

export function formatShortDate(isoDate) {
  if (!isoDate) return '—';
  const date = new Date(`${isoDate}T00:00:00`);
  if (Number.isNaN(date.getTime())) return isoDate;
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: '2-digit',
    year: 'numeric',
  });
}

export function exportSettlementsCsv(records, periodLabel) {
  const headers = [
    'Order ID',
    'Customer',
    'Merchant',
    'Order Date',
    'Order Amount (INR)',
    'Platform Fee (INR)',
    'Merchant Settlement (INR)',
    'Settlement Status',
  ];

  const rows = records.map((r) => [
    r.orderId,
    r.customerName,
    r.merchantName,
    r.orderDate,
    r.orderAmount,
    r.platformFee,
    r.settlementAmount,
    r.settlementStatus,
  ]);

  const csvContent = [headers, ...rows]
    .map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(','))
    .join('\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `cleverpe-settlements-${periodLabel.toLowerCase().replace(/\s+/g, '-')}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
