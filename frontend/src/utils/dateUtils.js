export function formatDisplayDate(dateInput, fallback = '—') {
  if (!dateInput) return fallback;
  const parsed = new Date(dateInput);
  if (Number.isNaN(parsed.getTime())) return String(dateInput);
  return parsed.toLocaleDateString('en-US', {
    month: 'short',
    day: '2-digit',
    year: 'numeric',
  });
}

export function formatShortDate(dateInput, fallback = '—') {
  if (!dateInput) return fallback;
  const parsed = new Date(dateInput);
  if (Number.isNaN(parsed.getTime())) return String(dateInput);
  return parsed.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
  });
}

export function isWithinDays(dateInput, days, referenceDate = new Date()) {
  if (!dateInput || !days) return true;
  const parsedMs = Date.parse(dateInput);
  if (Number.isNaN(parsedMs)) return false;
  const refMs =
    referenceDate instanceof Date
      ? referenceDate.getTime()
      : Date.parse(referenceDate);
  const diffDays = (refMs - parsedMs) / (1000 * 60 * 60 * 24);
  return diffDays <= days && diffDays >= -1;
}
