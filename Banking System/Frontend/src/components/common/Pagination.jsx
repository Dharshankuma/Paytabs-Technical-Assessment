import { ChevronLeft, ChevronRight } from 'lucide-react';

export default function Pagination({
  currentPage,
  totalPages,
  totalItems,
  pageSize,
  onPageChange,
}) {
  if (totalItems === 0) return null;

  const startItem = (currentPage - 1) * pageSize + 1;
  const endItem = Math.min(currentPage * pageSize, totalItems);

  const pageNumbers = [];
  for (let i = 1; i <= totalPages; i += 1) {
    pageNumbers.push(i);
  }

  return (
    <div className="d-flex flex-column flex-sm-row align-items-center justify-content-between gap-2 px-3 py-3 border-top">
      <div className="small text-secondary tabular-nums">
        Showing <span className="fw-semibold text-dark">{startItem}</span>–
        <span className="fw-semibold text-dark">{endItem}</span> of{' '}
        <span className="fw-semibold text-dark">{totalItems}</span> transactions
      </div>

      {totalPages > 1 ? (
        <nav aria-label="Transaction pagination">
          <ul className="pagination pagination-sm mb-0 gap-1">
            <li className={`page-item ${currentPage === 1 ? 'disabled' : ''}`}>
              <button
                type="button"
                className="page-link rounded-2 d-flex align-items-center justify-content-center"
                style={{ width: 32, height: 32 }}
                onClick={() => onPageChange(currentPage - 1)}
                disabled={currentPage === 1}
                aria-label="Previous page"
              >
                <ChevronLeft size={15} />
              </button>
            </li>

            {pageNumbers.map((page) => {
              const isActive = page === currentPage;
              return (
                <li key={page} className={`page-item ${isActive ? 'active' : ''}`}>
                  <button
                    type="button"
                    className="page-link rounded-2 tabular-nums fw-medium"
                    style={{
                      minWidth: 32,
                      height: 32,
                      backgroundColor: isActive ? 'var(--navy-900)' : '#ffffff',
                      borderColor: isActive ? 'var(--navy-900)' : 'var(--border-color)',
                      color: isActive ? '#ffffff' : 'var(--text-primary)',
                    }}
                    onClick={() => onPageChange(page)}
                  >
                    {page}
                  </button>
                </li>
              );
            })}

            <li className={`page-item ${currentPage === totalPages ? 'disabled' : ''}`}>
              <button
                type="button"
                className="page-link rounded-2 d-flex align-items-center justify-content-center"
                style={{ width: 32, height: 32 }}
                onClick={() => onPageChange(currentPage + 1)}
                disabled={currentPage === totalPages}
                aria-label="Next page"
              >
                <ChevronRight size={15} />
              </button>
            </li>
          </ul>
        </nav>
      ) : null}
    </div>
  );
}
