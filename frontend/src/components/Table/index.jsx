export default function Table({
  headers = [],
  data = [],
  rowKey,
  loading = false,
  skeletonRows = 5,
  emptyState = null,
  minWidthClass = 'min-w-[720px]',
}) {
  return (
    <div className="overflow-x-auto">
      <table className={`w-full ${minWidthClass} border-collapse text-left`}>
        <thead>
          <tr className="border-y border-[#E2E8F0] bg-[#F8FAFC]">
            {headers.map((header) => (
              <th
                key={header.key || header.label}
                className={`px-6 py-3.5 text-[11px] font-semibold tracking-[0.04em] text-[#64748B] uppercase ${
                  header.align === 'right' ? 'text-right' : 'text-left'
                } ${header.headerClassName || ''}`}
              >
                {header.label}
              </th>
            ))}
          </tr>
        </thead>

        <tbody className="divide-y divide-[#E2E8F0]">
          {loading ? (
            Array.from({ length: skeletonRows }).map((_, rowIndex) => (
              <tr key={rowIndex} className="animate-pulse">
                {headers.map((header) => (
                  <td
                    key={header.key || header.label}
                    className="px-6 py-4"
                  >
                    <div
                      className={`h-4 w-24 rounded bg-[#F1F5F9] ${
                        header.align === 'right' ? 'ml-auto' : ''
                      }`}
                    />
                  </td>
                ))}
              </tr>
            ))
          ) : data.length === 0 ? (
            <tr>
              <td colSpan={Math.max(headers.length, 1)} className="px-6 py-12 text-center">
                {emptyState || (
                  <p className="text-sm font-medium text-[#64748B]">
                    No records available.
                  </p>
                )}
              </td>
            </tr>
          ) : (
            data.map((row, index) => {
              const key =
                typeof rowKey === 'function'
                  ? rowKey(row, index)
                  : row[rowKey] ?? row.id ?? index;

              return (
                <tr
                  key={key}
                  className="transition duration-150 ease-out hover:bg-[#F8FAFC]"
                >
                  {headers.map((header) => {
                    const cellContent = header.render
                      ? header.render(row, index)
                      : row[header.key];

                    return (
                      <td
                        key={header.key || header.label}
                        className={`px-6 py-3.5 text-[13px] whitespace-nowrap ${
                          header.align === 'right' ? 'text-right' : 'text-left'
                        } ${header.cellClassName || 'text-[#334155]'}`}
                      >
                        {cellContent}
                      </td>
                    );
                  })}
                </tr>
              );
            })
          )}
        </tbody>
      </table>
    </div>
  );
}
