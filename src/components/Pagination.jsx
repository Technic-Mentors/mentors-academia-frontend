export default function Pagination({ pagination, onPageChange, onLimitChange }) {
    if (!pagination) return null;
    const { currentPage, totalPages, totalRecords, limit, hasNextPage, hasPreviousPage } = pagination;

    if (totalRecords === 0) return null;

    const start = (currentPage - 1) * limit + 1;
    const end = Math.min(currentPage * limit, totalRecords);

    return (
        <div className="flex flex-col items-center justify-between gap-3 py-4 text-sm text-[#768278] sm:flex-row">
            <div>
                Showing {start}-{end} of {totalRecords}
            </div>
            <div className="flex items-center gap-2">
                <select
                    value={limit}
                    onChange={(e) => onLimitChange(Number(e.target.value))}
                    className="rounded-full border border-[#e2e9e0] bg-white px-3 py-2 text-xs text-[#59705d] outline-none focus:border-[#91b296]"
                >
                    {[10, 20, 50].map((n) => (
                        <option key={n} value={n}>
                            {n} / page
                        </option>
                    ))}
                </select>
                <button
                    className="rounded-full border border-[#e2e9e0] bg-white px-4 py-2 text-xs font-semibold text-[#58715c] transition hover:bg-[#f3f7f1] disabled:opacity-40"
                    disabled={!hasPreviousPage}
                    onClick={() => onPageChange(currentPage - 1)}
                >
                    Previous
                </button>
                <span>
                    Page {currentPage} of {totalPages}
                </span>
                <button
                    className="rounded-full border border-[#e2e9e0] bg-white px-4 py-2 text-xs font-semibold text-[#58715c] transition hover:bg-[#f3f7f1] disabled:opacity-40"
                    disabled={!hasNextPage}
                    onClick={() => onPageChange(currentPage + 1)}
                >
                    Next
                </button>
            </div>
        </div>
    );
}
