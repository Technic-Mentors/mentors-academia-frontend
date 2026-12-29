const PAGE_SIZE_OPTIONS = [10, 20, 50];
const WINDOW_SIZE = 5;

const navButtonClass =
    "grid h-6 w-6 place-items-center rounded-md border border-[#e3e8e2] bg-white text-[#1f2e22] transition hover:bg-[#f5f6fa] disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-white";

// Same prop API as Pagination.jsx (a drop-in swap for instructor pages) but
// with no border/background of its own, so it renders as the last row inside
// the table's existing card instead of as a separate card below it.
export default function InstructorPagination({ pagination, onPageChange, onLimitChange }) {
    if (!pagination) return null;
    const { currentPage, totalPages, totalRecords, limit, hasNextPage, hasPreviousPage } = pagination;

    if (totalRecords === 0) return null;

    const start = (currentPage - 1) * limit + 1;
    const end = Math.min(currentPage * limit, totalRecords);

    let firstPage = Math.max(1, currentPage - Math.floor(WINDOW_SIZE / 2));
    const lastPage = Math.min(totalPages, firstPage + WINDOW_SIZE - 1);
    firstPage = Math.max(1, lastPage - WINDOW_SIZE + 1);
    const pages = [];
    for (let p = firstPage; p <= lastPage; p++) pages.push(p);

    return (
        <div className="flex flex-col items-center justify-between gap-2 border-t border-[#e3e8e2] px-2.5 py-2 text-[11px] text-[#657368] sm:flex-row">
            <div className="flex items-center gap-1.5">
                <span>Rows:</span>
                <select
                    value={limit}
                    onChange={(e) => onLimitChange(Number(e.target.value))}
                    className="rounded-md border border-[#e3e8e2] bg-white px-1.5 py-1 text-[11px] text-[#1f2e22] outline-none focus:border-[#244438]"
                >
                    {PAGE_SIZE_OPTIONS.map((n) => (
                        <option key={n} value={n}>
                            {n}
                        </option>
                    ))}
                </select>
            </div>

            <div>
                {start}-{end} of {totalRecords}
            </div>

            <div className="flex items-center gap-1">
                <button className={navButtonClass} disabled={currentPage === 1} onClick={() => onPageChange(1)} aria-label="First page">
                    «
                </button>
                <button className={navButtonClass} disabled={!hasPreviousPage} onClick={() => onPageChange(currentPage - 1)} aria-label="Previous page">
                    ‹
                </button>
                {pages.map((p) => (
                    <button
                        key={p}
                        onClick={() => onPageChange(p)}
                        aria-current={p === currentPage ? "page" : undefined}
                        className={`grid h-6 w-6 place-items-center rounded-md text-[11px] font-semibold transition ${
                            p === currentPage ? "bg-[#244438] text-white" : "border border-[#e3e8e2] bg-white text-[#1f2e22] hover:bg-[#f5f6fa]"
                        }`}
                    >
                        {p}
                    </button>
                ))}
                <button className={navButtonClass} disabled={!hasNextPage} onClick={() => onPageChange(currentPage + 1)} aria-label="Next page">
                    ›
                </button>
                <button className={navButtonClass} disabled={currentPage === totalPages} onClick={() => onPageChange(totalPages)} aria-label="Last page">
                    »
                </button>
            </div>
        </div>
    );
}
