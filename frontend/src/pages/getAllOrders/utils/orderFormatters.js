export function formatINR(amount) {
  if (amount == null || Number.isNaN(Number(amount))) return '₹0';
  return `₹${Number(amount).toLocaleString('en-IN')}`;
}

export function formatCompactINR(amount) {
  const num = Number(amount) || 0;
  if (num >= 100000) {
    return `₹${(num / 100000).toFixed(1)}L`;
  }
  return formatINR(num);
}

export function formatDisplayDate(isoDate) {
  if (!isoDate) return '—';
  const date = new Date(`${isoDate}T00:00:00`);
  if (Number.isNaN(date.getTime())) return isoDate;
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: '2-digit',
    year: 'numeric',
  });
}

export function formatInputDate(isoDate) {
  if (!isoDate) return '';
  const parts = isoDate.split('-');
  if (parts.length !== 3) return isoDate;
  return `${parts[1]}/${parts[2]}/${parts[0]}`;
}
