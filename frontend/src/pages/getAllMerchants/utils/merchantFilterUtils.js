export const DEFAULT_MERCHANT_FILTERS = {
  search: '',
  sortBy: 'newest',
  category: 'all',
  city: 'all',
  timeRange: 'all',
};

const TIME_DAYS = {
  weekly: 7,
  monthly: 30,
  quarterly: 90,
  yearly: 365,
};

export function filterAndSortMerchants(
  merchants = [],
  filters = DEFAULT_MERCHANT_FILTERS
) {
  const query = filters.search.trim().toLowerCase();
  const days = TIME_DAYS[filters.timeRange] || null;
  const referenceMs = Math.max(
    new Date('2026-12-11T23:59:59').getTime(),
    ...merchants.map((m) => Date.parse(m.registrationDate) || 0)
  );

  const filtered = merchants.filter((merchant) => {
    if (query) {
      const hit =
        merchant.businessName?.toLowerCase().includes(query) ||
        merchant.merchantId?.toLowerCase().includes(query) ||
        merchant.city?.toLowerCase().includes(query) ||
        merchant.ownerName?.toLowerCase().includes(query);
      if (!hit) return false;
    }

    if (
      filters.category !== 'all' &&
      merchant.businessCategory !== filters.category
    ) {
      return false;
    }

    if (filters.city !== 'all' && merchant.city !== filters.city) {
      return false;
    }

    if (days) {
      const regMs = Date.parse(merchant.registrationDate);
      if (Number.isNaN(regMs)) return false;
      const diffDays = (referenceMs - regMs) / (1000 * 60 * 60 * 24);
      if (diffDays > days || diffDays < -1) return false;
    }

    return true;
  });

  return [...filtered].sort((a, b) => {
    if (filters.sortBy === 'name_asc') {
      return (a.businessName || '').localeCompare(b.businessName || '');
    }
    const dateA = Date.parse(a.registrationDate) || 0;
    const dateB = Date.parse(b.registrationDate) || 0;
    return filters.sortBy === 'oldest' ? dateA - dateB : dateB - dateA;
  });
}

export function getPagedMerchants(list = [], currentPage = 1, pageSize = 8) {
  const totalPages = Math.max(1, Math.ceil(list.length / pageSize));
  const safePage = Math.min(currentPage, totalPages);
  const start = (safePage - 1) * pageSize;
  return list.slice(start, start + pageSize);
}
