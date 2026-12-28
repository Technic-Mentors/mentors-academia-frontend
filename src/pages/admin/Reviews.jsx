import { useState } from "react";
import usePaginatedList from "../../hooks/usePaginatedList.js";
import * as reviewsApi from "../../api/reviews.js";
import { apiErrorMessage } from "../../api/client.js";
import { useToast } from "../../context/ToastContext.jsx";
import { LoadingSpinner, ErrorState, EmptyState } from "../../components/Feedback.jsx";
import Pagination from "../../components/Pagination.jsx";
import Breadcrumbs from "../../components/Breadcrumbs.jsx";
import ConfirmDialog from "../../components/ConfirmDialog.jsx";
import DateRangeFilter from "../../components/DateRangeFilter.jsx";
import SearchFilterBar, { FilterIconButton, useFilterToggle } from "../../components/FilterPanel.jsx";

export default function AdminReviews() {
    const toast = useToast();
    const { data, pagination, isLoading, error, params, setPage, setLimit, setFilter, refetch } = usePaginatedList(reviewsApi.listAllReviews, {});
    const [deleteTarget, setDeleteTarget] = useState(null);
    const [deleting, setDeleting] = useState(false);
    const [filtersOpen, setFiltersOpen] = useFilterToggle();

    const confirmDelete = async () => {
        setDeleting(true);
        try {
            await reviewsApi.deleteReview(deleteTarget.id);
            setDeleteTarget(null);
            refetch();
        } catch (err) {
            toast.error(apiErrorMessage(err));
        } finally {
            setDeleting(false);
        }
    };

    if (isLoading) return <LoadingSpinner />;
    if (error) return <ErrorState message={error} onRetry={refetch} />;

    return (
        <div>
            <Breadcrumbs items={[{ label: "Dashboard", to: "/admin" }, { label: "Reviews" }]} />
            <div className="fade-up relative mb-4 flex items-center justify-between gap-4 overflow-hidden rounded-2xl border border-[#e4e9f5] bg-gradient-to-br from-[#eef2fb] to-[#e4ecfa] px-5 py-4">
                <div>
                    <h2 className="text-2xl font-semibold tracking-tight text-[#1f2b47]">Reviews</h2>
                    <p className="mt-0.5 text-xs text-[#6b7589]">Moderate course reviews students have posted across every course.</p>
                </div>
                <img src="/assets/admin/testimonials.png" alt="" className="hidden h-20 w-auto shrink-0 object-contain sm:block" />
            </div>

            <div className="mb-4 flex justify-end">
                <FilterIconButton open={filtersOpen} onClick={() => setFiltersOpen((v) => !v)} />
            </div>

            <div className="mb-4">
                <SearchFilterBar
                    open={filtersOpen}
                    filters={
                        <>
                            <select
                                aria-label="Filter by rating"
                                value={params.rating || ""}
                                onChange={(e) => setFilter("rating", e.target.value || undefined)}
                                className="rounded-full border border-[#e4e7ec] bg-white px-3 py-1.5 text-xs font-semibold text-[#44546b] outline-none focus:border-[#F69133]"
                            >
                                <option value="">All ratings</option>
                                {[5, 4, 3, 2, 1].map((n) => (
                                    <option key={n} value={n}>
                                        {n} star{n === 1 ? "" : "s"}
                                    </option>
                                ))}
                            </select>
                            <DateRangeFilter dateFrom={params.dateFrom} dateTo={params.dateTo} onChange={setFilter} />
                        </>
                    }
                />
            </div>

            {data.length === 0 ? (
                <EmptyState title="No reviews yet" />
            ) : (
                <div className="overflow-hidden rounded-xl border border-[#e9ebf1] bg-white">
                    {data.map((review) => (
                        <div key={review.id} className="border-b border-[#f0f1f5] p-4 last:border-0">
                            <div className="flex items-start justify-between gap-3">
                                <div className="min-w-0">
                                    <p className="truncate text-sm font-semibold text-[#2c3752]">
                                        {review.student_name} <span className="ml-1 font-normal text-[#8a94a6]">· {review.student_email}</span>
                                    </p>
                                    <p className="text-xs text-[#8a94a6]">
                                        {review.course_title} · <span className="text-[#c9951f]">★ {review.rating}</span>
                                    </p>
                                    {review.comment && <p className="mt-1.5 text-sm text-[#44546b]">{review.comment}</p>}
                                    <p className="mt-1 text-xs text-[#8a94a6]">
                                        {new Date(review.created_at).toLocaleDateString()}
                                        {review.updated_at && review.updated_at !== review.created_at ? " · edited" : ""}
                                    </p>
                                </div>
                                <button onClick={() => setDeleteTarget(review)} className="shrink-0 text-xs font-semibold text-rose-600 hover:underline">
                                    Delete
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            )}
            <div className="mt-3">
                <Pagination pagination={pagination} onPageChange={setPage} onLimitChange={setLimit} />
            </div>

            <ConfirmDialog
                tone="admin"
                open={Boolean(deleteTarget)}
                onClose={() => setDeleteTarget(null)}
                onConfirm={confirmDelete}
                busy={deleting}
                title="Delete this review?"
                description="This permanently removes the review from the course page."
                confirmLabel="Delete"
            />
        </div>
    );
}
