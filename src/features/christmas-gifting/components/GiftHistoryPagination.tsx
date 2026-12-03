import type { ApiPagination } from '../../../app/lib/api-types';

export default function GiftHistoryPagination({
  pagination,
  onPage,
}: { pagination: ApiPagination; onPage: (page: number) => void }) {
  const { currentPage, totalPages, hasPreviousPage, hasNextPage } = pagination;
  if (totalPages < 2) return null;

  return (
    <nav aria-label="Gift history pages" className="mt-4 flex items-center justify-between gap-2 text-sm">
      <button
        type="button"
        disabled={!hasPreviousPage}
        onClick={() => onPage(currentPage - 1)}
        className="rounded-full border border-gray-200 px-3 py-2 font-semibold text-primary disabled:opacity-40"
      >
        Previous
      </button>
      <span className="text-ink-soft">Page {currentPage} of {totalPages}</span>
      <button
        type="button"
        disabled={!hasNextPage}
        onClick={() => onPage(currentPage + 1)}
        className="rounded-full border border-gray-200 px-3 py-2 font-semibold text-primary disabled:opacity-40"
      >
        Next
      </button>
    </nav>
  );
}
