import { ChevronLeftIcon, ChevronRightIcon } from './Icons';

interface PaginationProps {
  total: number;
  limit: number;
  offset: number;
  onChangeOffset: (nextOffset: number) => void;
  disabled?: boolean;
  compact?: boolean;
}

export function Pagination({
  total,
  limit,
  offset,
  onChangeOffset,
  disabled = false,
  compact = false,
}: PaginationProps) {
  if (total <= limit && offset === 0) {
    return null;
  }

  const start = total === 0 ? 0 : offset + 1;
  const end = Math.min(offset + limit, total);
  const canPrev = offset > 0;
  const canNext = offset + limit < total;

  return (
    <nav
      className={`pagination ${compact ? 'pagination--compact' : ''}`}
      aria-label="Pagination"
    >
      <span className="pagination__range">
        {start}–{end} of {total}
      </span>
      <div className="pagination__controls">
        <button
          type="button"
          className="btn btn--ghost btn--sm"
          onClick={() => onChangeOffset(Math.max(0, offset - limit))}
          disabled={disabled || !canPrev}
          aria-label="Previous page"
        >
          <ChevronLeftIcon size={15} />
          {!compact && <span>Prev</span>}
        </button>
        <button
          type="button"
          className="btn btn--ghost btn--sm"
          onClick={() => onChangeOffset(offset + limit)}
          disabled={disabled || !canNext}
          aria-label="Next page"
        >
          {!compact && <span>Next</span>}
          <ChevronRightIcon size={15} />
        </button>
      </div>
    </nav>
  );
}
