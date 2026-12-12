export function formatINR(amount) {
  if (amount == null || Number.isNaN(Number(amount))) return '₹0';
  return `₹${Number(amount).toLocaleString('en-IN')}`;
}

export function formatShortDate(isoDate) {
  if (!isoDate) return '—';
  const normalized = isoDate.includes('T') ? isoDate : `${isoDate}T00:00:00`;
  const date = new Date(normalized);
  if (Number.isNaN(date.getTime())) return isoDate;
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: '2-digit',
    year: 'numeric',
  });
}

function toIsoDate(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getDateRangeForPreset(preset, referenceDate = new Date()) {
  const end = new Date(referenceDate);
  if (preset === 'Today') {
    const iso = toIsoDate(end);
    return { startDate: iso, endDate: iso };
  }
  if (preset === 'This Week') {
    const start = new Date(end);
    start.setDate(end.getDate() - 6);
    return { startDate: toIsoDate(start), endDate: toIsoDate(end) };
  }
  if (preset === 'This Month') {
    const start = new Date(end.getFullYear(), end.getMonth(), 1);
    return { startDate: toIsoDate(start), endDate: toIsoDate(end) };
  }
  return { startDate: null, endDate: null };
}
