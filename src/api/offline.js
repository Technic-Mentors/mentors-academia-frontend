/**
 * True only when the request never got a response at all - the backend is
 * down/unreachable (connection refused, DNS failure, CORS preflight block,
 * timeout). A real 4xx/5xx from a running backend has a `response` and must
 * keep rejecting normally; only a true "nothing answered" case should fall
 * back to static demo content.
 */
export function isOffline(error) {
    return Boolean(error) && !error.response;
}

/**
 * Slices a static array the same way the real paginated-list API contract
 * does, so a fallback can stand in for `usePaginatedList` undetected.
 */
export function paginate(items, { page = 1, limit = 10 } = {}) {
    const currentPage = Number(page) || 1;
    const perPage = Number(limit) || 10;
    const totalRecords = items.length;
    const totalPages = Math.max(1, Math.ceil(totalRecords / perPage));
    const start = (currentPage - 1) * perPage;
    return {
        success: true,
        data: items.slice(start, start + perPage),
        pagination: {
            currentPage,
            limit: perPage,
            totalRecords,
            totalPages,
            hasNextPage: currentPage < totalPages,
            hasPreviousPage: currentPage > 1
        }
    };
}
