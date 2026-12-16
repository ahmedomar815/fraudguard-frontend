export default function TablePagination({ page, pageSize, totalCount, itemCount, label, loading, onPageChange }) {
  const pageCount = Math.max(1, Math.ceil(totalCount / pageSize));
  const firstItem = totalCount === 0 ? 0 : (page - 1) * pageSize + 1;
  const lastItem = Math.min(totalCount, (page - 1) * pageSize + itemCount);

  return <div className="table-footer">
    <span>{loading ? `Loading ${label}…` : `Showing ${firstItem}–${lastItem} of ${totalCount} ${label}`}</span>
    <div>
      <button type="button" className="pager-button" disabled={loading || page <= 1} onClick={() => onPageChange(page - 1)} aria-label={`Previous ${label} page`}>←</button>
      <span>Page {page} of {pageCount}</span>
      <button type="button" className="pager-button" disabled={loading || page >= pageCount} onClick={() => onPageChange(page + 1)} aria-label={`Next ${label} page`}>→</button>
    </div>
  </div>;
}
