export function formatINR(amount, fallback = '₹0') {
  if (amount === null || amount === undefined || amount === '') {
    return fallback;
  }
  if (typeof amount === 'string' && amount.trim().startsWith('₹')) {
    return amount;
  }
  const numeric = Number(amount);
  if (Number.isNaN(numeric)) return fallback;
  return `₹${numeric.toLocaleString('en-IN')}`;
}

export function formatINRCompact(amount, fallback = '₹0') {
  if (amount === null || amount === undefined || amount === '') {
    return fallback;
  }
  const numeric = Number(amount);
  if (Number.isNaN(numeric)) return fallback;
  if (numeric >= 10000000) {
    return `₹${(numeric / 10000000).toFixed(2).replace(/\.00$/, '')}Cr`;
  }
  if (numeric >= 100000) {
    return `₹${(numeric / 100000).toFixed(2).replace(/\.?0+$/, '')}L`;
  }
  if (numeric >= 1000) {
    return `₹${(numeric / 1000).toFixed(1).replace(/\.0$/, '')}K`;
  }
  return `₹${numeric.toLocaleString('en-IN')}`;
}
