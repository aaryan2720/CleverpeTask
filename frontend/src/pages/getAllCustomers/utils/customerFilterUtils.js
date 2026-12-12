export const DEFAULT_FILTERS = {
  search: '',
  searchId: '',
  city: 'all',
  status: 'all',
  dateRange: 'all',
  sortBy: 'newest',
};

const DATE_RANGE_DAYS = {
  week: 7,
  month: 30,
  quarter: 90,
};

export function filterAndSortCustomers(customers = [], filters = DEFAULT_FILTERS) {
  const search = filters.search.trim().toLowerCase();
  const searchId = filters.searchId.trim().toLowerCase();
  const rangeDays = DATE_RANGE_DAYS[filters.dateRange] || null;
  const referenceMs = Math.max(
    new Date('2026-12-11T23:59:59').getTime(),
    ...customers.map((c) => Date.parse(c.registrationDate) || 0)
  );

  const filtered = customers.filter((customer) => {
    if (search) {
      const hit =
        customer.fullName?.toLowerCase().includes(search) ||
        customer.phone?.toLowerCase().includes(search) ||
        customer.email?.toLowerCase().includes(search);
      if (!hit) return false;
    }

    if (searchId && !customer.customerId?.toLowerCase().includes(searchId)) {
      return false;
    }

    if (filters.city !== 'all' && customer.city !== filters.city) {
      return false;
    }

    if (filters.status !== 'all' && customer.status !== filters.status) {
      return false;
    }

    if (rangeDays) {
      const regMs = Date.parse(customer.registrationDate);
      if (Number.isNaN(regMs)) return false;
      const diffDays = (referenceMs - regMs) / (1000 * 60 * 60 * 24);
      if (diffDays > rangeDays || diffDays < -1) return false;
    }

    return true;
  });

  return [...filtered].sort((a, b) => {
    if (filters.sortBy === 'name_asc') {
      return (a.fullName || '').localeCompare(b.fullName || '');
    }
    if (filters.sortBy === 'most_orders') {
      return (b.totalOrders || 0) - (a.totalOrders || 0);
    }
    const dateA = Date.parse(a.registrationDate) || 0;
    const dateB = Date.parse(b.registrationDate) || 0;
    return filters.sortBy === 'oldest' ? dateA - dateB : dateB - dateA;
  });
}

export function getPagedCustomers(list = [], currentPage = 1, pageSize = 10) {
  const totalPages = Math.max(1, Math.ceil(list.length / pageSize));
  const safePage = Math.min(currentPage, totalPages);
  const start = (safePage - 1) * pageSize;
  return list.slice(start, start + pageSize);
}
