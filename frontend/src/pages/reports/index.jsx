import { useMemo, useState } from 'react';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { useDebounce } from '../../utils/useDebounce';
import ReportsHeader from './components/ReportsHeader';
import ReportPeriodBar from './components/ReportPeriodBar';
import SettlementOverviewCards from './components/SettlementOverviewCards';
import SettlementRecordsTable from './components/SettlementRecordsTable';
import SettlementPagination from './components/SettlementPagination';
import { downloadSettlementExcel, fetchSettlementReport } from './service/reportsService';
import { getDateRangeForPreset } from './utils/reportUtils';

const ROWS_PER_PAGE = 10;

export default function ReportsPage() {
  const [period, setPeriod] = useState('This Month');
  const [customRange, setCustomRange] = useState({
    start: '2026-11-10',
    end: '2026-12-10',
  });
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const debouncedSearch = useDebounce(search, 400);

  const dateFilter = useMemo(() => {
    if (period === 'Custom') {
      return { startDate: customRange.start, endDate: customRange.end };
    }
    return getDateRangeForPreset(period, new Date());
  }, [period, customRange]);

  const reportQuery = useQuery({
    queryKey: ['reports', 'settlements', dateFilter.startDate, dateFilter.endDate, debouncedSearch, page],
    queryFn: () =>
      fetchSettlementReport({
        startDate: dateFilter.startDate,
        endDate: dateFilter.endDate,
        search: debouncedSearch,
        page,
        limit: ROWS_PER_PAGE,
      }),
    placeholderData: keepPreviousData,
  });

  const records = reportQuery.data?.records || [];
  const totalItems = reportQuery.data?.totalItems || 0;
  const overview = reportQuery.data?.overview || {
    totalOrderAmount: 0,
    processingFee: 0,
    merchantSettlementAmount: 0,
    pendingSettlementAmount: 0,
  };

  const handleSelectPeriod = (nextPeriod) => {
    setPeriod(nextPeriod);
    setPage(1);
  };

  const handleApplyCustomRange = (range) => {
    setCustomRange(range);
    setPeriod('Custom');
    setPage(1);
  };

  const handleSearchChange = (value) => {
    setSearch(value);
    setPage(1);
  };

  const handleDownloadExcel = async () => {
    try {
      await downloadSettlementExcel({
        startDate: dateFilter.startDate,
        endDate: dateFilter.endDate,
        search,
        periodLabel: period,
      });
      toast.success('Settlement Excel report downloaded');
    } catch {
      toast.error('Failed to download settlement report');
    }
  };

  return (
    <div className="-mx-6 -mt-6 flex min-h-full flex-col">
      <ReportsHeader />

      <div className="flex flex-1 flex-col gap-[20px] p-[24px]">
        <ReportPeriodBar
          period={period}
          customRange={customRange}
          onSelectPeriod={handleSelectPeriod}
          onApplyCustomRange={handleApplyCustomRange}
          onDownloadCsv={handleDownloadExcel}
        />

        <SettlementOverviewCards overview={overview} />

        <SettlementRecordsTable
          records={records}
          totalCount={totalItems}
          search={search}
          onSearchChange={handleSearchChange}
          footer={
            <SettlementPagination
              page={page}
              rowsPerPage={ROWS_PER_PAGE}
              totalItems={totalItems}
              onPageChange={setPage}
            />
          }
        />
      </div>
    </div>
  );
}
