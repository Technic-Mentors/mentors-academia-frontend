const PAGE_SIZE_OPTIONS = [10, 20, 50];
const WINDOW_SIZE = 5;

const navButtonClass =
    "grid h-8 w-8 place-items-center rounded-lg border border-[#e4e7ec] bg-white text-[#44546b] transition hover:bg-[#f7f8fa] disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-white";

export default function Pagination({ pagination, onPageChange, onLimitChange }) {
    if (!pagination) return null;
    const { currentPage, totalPages, totalRecords, limit, hasNextPage, hasPreviousPage } = pagination;

    if (totalRecords === 0) return null;

    const start = (currentPage - 1) * limit + 1;
    const end = Math.min(currentPage * limit, totalRecords);

    // A small window of page-number buttons centered on the current page.
    let firstPage = Math.max(1, currentPage - Math.floor(WINDOW_SIZE / 2));
    const lastPage = Math.min(totalPages, firstPage + WINDOW_SIZE - 1);
    firstPage = Math.max(1, lastPage - WINDOW_SIZE + 1);
    const pages = [];
    for (let p = firstPage; p <= lastPage; p++) pages.push(p);

    return (
        <div className="mt-auto flex flex-col items-center justify-between gap-3 rounded-xl border border-[#e9ebf1] bg-white px-4 pb-3 pt-4 text-sm text-[#44546b] sm:flex-row">
            <div className="flex items-center gap-2">
                <span className="text-[#8a94a6]">Records per page:</span>
                <select
                    value={limit}
                    onChange={(e) => onLimitChange(Number(e.target.value))}
                    className="rounded-lg border border-[#e4e7ec] bg-white px-2.5 py-1.5 text-sm text-[#44546b] outline-none focus:border-[#F69133]"
                >
                    {PAGE_SIZE_OPTIONS.map((n) => (
                        <option key={n} value={n}>
                            {n}
                        </option>
                    ))}
                </select>
            </div>

            <div className="text-[#8a94a6]">
                {start} - {end} of {totalRecords}
            </div>

            <div className="flex items-center gap-1.5">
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
                        className={`grid h-8 w-8 place-items-center rounded-lg text-sm font-semibold transition ${
                            p === currentPage ? "bg-[#2541a8] text-white" : "border border-[#e4e7ec] bg-white text-[#44546b] hover:bg-[#f7f8fa]"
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
