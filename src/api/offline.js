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

// Whichever of these timestamp fields an item actually has is what a
// dateFrom/dateTo filter checks against - different demo entities use
// different column names (issued_at for certificates, enrolled_at for
// enrollments, created_at for everything else), same as the real backend's
// per-module date column.
const DATE_FIELD_CANDIDATES = ["created_at", "issued_at", "submitted_at", "enrolled_at"];

function matchesDateRange(item, dateFrom, dateTo) {
    const field = DATE_FIELD_CANDIDATES.find((f) => item[f]);
    if (!field) return true;
    const value = new Date(item[field]).getTime();
    if (dateFrom && value < new Date(`${dateFrom}T00:00:00`).getTime()) return false;
    if (dateTo && value > new Date(`${dateTo}T23:59:59`).getTime()) return false;
    return true;
}

/**
 * Slices a static array the same way the real paginated-list API contract
 * does, so a fallback can stand in for `usePaginatedList` undetected. Also
 * applies the same dateFrom/dateTo filtering every admin list page's real
 * backend endpoint now supports, so the offline/demo path behaves identically.
 */
export function paginate(items, { page = 1, limit = 10, dateFrom, dateTo } = {}) {
    const filtered = dateFrom || dateTo ? items.filter((item) => matchesDateRange(item, dateFrom, dateTo)) : items;
    const currentPage = Number(page) || 1;
    const perPage = Number(limit) || 10;
    const totalRecords = filtered.length;
    const totalPages = Math.max(1, Math.ceil(totalRecords / perPage));
    const start = (currentPage - 1) * perPage;
    return {
        success: true,
        data: filtered.slice(start, start + perPage),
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
