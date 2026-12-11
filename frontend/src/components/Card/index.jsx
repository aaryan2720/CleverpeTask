export default function Card({
  title,
  subtitle,
  action,
  children,
  className = '',
  bodyClassName = '',
}) {
  const hasHeader = Boolean(title || subtitle || action);

  return (
    <div
      className={`rounded-[10px] border border-[#E2E8F0] bg-[#FFFFFF] shadow-[0_1px_3px_rgba(15,23,42,0.04)] ${className}`}
    >
      {hasHeader && (
        <div className="flex flex-wrap items-start justify-between gap-3 px-6 pt-5 pb-4">
          <div>
            {title && (
              <h2 className="text-[16px] leading-[22px] font-semibold tracking-[-0.01em] text-[#0F172A]">
                {title}
              </h2>
            )}
            {subtitle && (
              <p className="mt-1 text-[13px] text-[#64748B]">{subtitle}</p>
            )}
          </div>
          {action && <div className="shrink-0">{action}</div>}
        </div>
      )}
      <div className={bodyClassName || (hasHeader ? 'px-6 pb-6' : 'p-6')}>
        {children}
      </div>
    </div>
  );
}
