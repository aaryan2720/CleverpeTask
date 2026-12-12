export const DEFAULT_LENDER_FILTERS = {
  search: '',
  lenderId: '',
  status: 'all',
  ordersRange: 'all',
  sortBy: 'value_desc',
};

export function filterAndSortLenders(
  lenders = [],
  filters = DEFAULT_LENDER_FILTERS
) {
  const search = filters.search.trim().toLowerCase();
  const lenderId = filters.lenderId.trim().toLowerCase();

  const filtered = lenders.filter((lender) => {
    if (search) {
      const hit =
        lender.lenderName?.toLowerCase().includes(search) ||
        lender.lenderCode?.toLowerCase().includes(search) ||
        lender.email?.toLowerCase().includes(search) ||
        lender.phone?.toLowerCase().includes(search);
      if (!hit) return false;
    }

    if (lenderId && !lender.lenderCode?.toLowerCase().includes(lenderId)) {
      return false;
    }

    if (filters.status !== 'all' && lender.status !== filters.status) {
      return false;
    }

    const orders = lender.associatedOrders || 0;
    if (filters.ordersRange === '20_plus' && orders < 20) return false;
    if (filters.ordersRange === '10_to_19' && (orders < 10 || orders > 19)) {
      return false;
    }
    if (filters.ordersRange === 'under_10' && orders >= 10) return false;

    return true;
  });

  return [...filtered].sort((a, b) => {
    if (filters.sortBy === 'value_asc') {
      return (a.totalOrderValue || 0) - (b.totalOrderValue || 0);
    }
    if (filters.sortBy === 'orders_desc') {
      return (b.associatedOrders || 0) - (a.associatedOrders || 0);
    }
    if (filters.sortBy === 'name_asc') {
      return (a.lenderName || '').localeCompare(b.lenderName || '');
    }
    return (b.totalOrderValue || 0) - (a.totalOrderValue || 0);
  });
}

export function getPagedLenders(list = [], currentPage = 1, pageSize = 8) {
  const totalPages = Math.max(1, Math.ceil(list.length / pageSize));
  const safePage = Math.min(currentPage, totalPages);
  const start = (safePage - 1) * pageSize;
  return list.slice(start, start + pageSize);
}
