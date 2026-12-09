import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Button, Card } from '../ui';
import { cn } from '../../utils/cn';
import { getPaginationMeta } from '../../utils/pagination';

export function PaginationBar({
  page = 1,
  totalPages = 1,
  totalItems = 0,
  hasPrevPage = false,
  hasNextPage = false,
  isLoading = false,
  singularLabel = 'item',
  pluralLabel = 'items',
  suffixText = 'total',
  onPrevPage,
  onNextPage,
  className = '',
}) {
  const { safePage, safeTotalPages, safeTotalItems, itemLabel, suffix } =
    getPaginationMeta({
      page,
      totalPages,
      totalItems,
      singularLabel,
      pluralLabel,
      suffixText,
    });

  return (
    <Card padding="sm" className={cn(className)}>
      <nav
        aria-label="Pagination"
        className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between"
      >
        <p className="text-xs text-text-secondary">
          Showing page <strong className="text-text-primary">{safePage}</strong> of{' '}
          <strong className="text-text-primary">{safeTotalPages}</strong> ·{' '}
          <strong className="text-text-primary">{safeTotalItems}</strong>{' '}
          {itemLabel}
          {suffix ? ` ${suffix}` : ''}
        </p>

        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            disabled={!hasPrevPage || isLoading}
            onClick={onPrevPage}
            leftIcon={<ChevronLeft className="h-4 w-4" aria-hidden="true" />}
          >
            Previous
          </Button>
          <Button
            variant="outline"
            size="sm"
            disabled={!hasNextPage || isLoading}
            onClick={onNextPage}
            rightIcon={<ChevronRight className="h-4 w-4" aria-hidden="true" />}
          >
            Next
          </Button>
        </div>
      </nav>
    </Card>
  );
}

export default PaginationBar;
