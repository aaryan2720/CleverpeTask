import { useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import ReportsHeader from './components/ReportsHeader';
import ReportPeriodBar from './components/ReportPeriodBar';
import SettlementOverviewCards from './components/SettlementOverviewCards';
import SettlementRecordsTable from './components/SettlementRecordsTable';
import SettlementPagination from './components/SettlementPagination';
import { fetchSettlementReport } from './service/reportsService';
import { exportSettlementsCsv } from './utils/reportUtils';

const ROWS_PER_PAGE = 10;

export default function ReportsPage() {
  const [period, setPeriod] = useState('This Month');
  const [customRange, setCustomRange] = useState({
    start: '2026-12-01',
    end: '2026-12-10',
  });
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);

  const { records, overview } = useMemo(
    () => fetchSettlementReport({ period, customRange, search }),
    [period, customRange, search]
  );

  const paginatedRecords = useMemo(() => {
    const start = (page - 1) * ROWS_PER_PAGE;
    return records.slice(start, start + ROWS_PER_PAGE);
  }, [records, page]);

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

  const handleDownloadCsv = () => {
    if (records.length === 0) {
      toast.error('No records to export for this period');
      return;
    }
    exportSettlementsCsv(records, period);
    toast.success(`Exported ${records.length} settlement records`);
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
          onDownloadCsv={handleDownloadCsv}
        />

        <SettlementOverviewCards overview={overview} />

        <SettlementRecordsTable
          records={paginatedRecords}
          totalCount={records.length}
          search={search}
          onSearchChange={handleSearchChange}
          footer={
            <SettlementPagination
              page={page}
              rowsPerPage={ROWS_PER_PAGE}
              totalItems={records.length}
              onPageChange={setPage}
            />
          }
        />
      </div>
    </div>
  );
}
