const COLUMN_CLASSES = {
  1: 'grid-cols-1',
  2: 'grid-cols-1 lg:grid-cols-2',
  3: 'grid-cols-1 md:grid-cols-3',
  4: 'grid-cols-1 sm:grid-cols-2 xl:grid-cols-4',
};

const GAP_CLASSES = {
  sm: 'gap-3',
  md: 'gap-4',
  lg: 'gap-6',
};

export default function Grid({
  cols = 4,
  gap = 'lg',
  children,
  className = '',
}) {
  const colClass = COLUMN_CLASSES[cols] || COLUMN_CLASSES[4];
  const gapClass = GAP_CLASSES[gap] || GAP_CLASSES.lg;

  return (
    <div className={`grid ${colClass} ${gapClass} ${className}`}>
      {children}
    </div>
  );
}
