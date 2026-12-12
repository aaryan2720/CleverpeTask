import { formatINRCompact } from '../../../utils/currencyUtils';

function toIsoDate(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/**
 * Converts a Dashboard preset ('today' | 'week' | 'month' | 'custom')
 * into `{ startDate, endDate }` (`YYYY-MM-DD`) so preset strings are never sent.
 */
export function resolveDashboardDateParams(range = 'month', customDates = {}) {
  if (range === 'custom' && customDates?.startDate && customDates?.endDate) {
    return {
      startDate: customDates.startDate,
      endDate: customDates.endDate,
    };
  }

  const end = new Date();
  const start = new Date(end);

  if (range === 'today') {
    const iso = toIsoDate(end);
    return { startDate: iso, endDate: iso };
  }

  if (range === 'week') {
    start.setDate(end.getDate() - 6);
    return { startDate: toIsoDate(start), endDate: toIsoDate(end) };
  }

  // Default: last 30 days ('month')
  start.setDate(end.getDate() - 29);
  return { startDate: toIsoDate(start), endDate: toIsoDate(end) };
}

export function formatSignedPercent(val) {
  const num = Number(val) || 0;
  const sign = num >= 0 ? '+' : '';
  return `${sign}${num.toFixed(1)}%`;
}

export function formatRupeesCompact(rupees) {
  return formatINRCompact(rupees);
}
