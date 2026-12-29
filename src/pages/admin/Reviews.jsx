import { useState } from "react";
import usePaginatedList from "../../hooks/usePaginatedList.js";
import useListStats from "../../hooks/useListStats.js";
import * as reviewsApi from "../../api/reviews.js";
import { apiErrorMessage } from "../../api/client.js";
import { useToast } from "../../context/ToastContext.jsx";
import { LoadingSpinner, ErrorState, EmptyState } from "../../components/Feedback.jsx";
import Pagination from "../../components/Pagination.jsx";
import Breadcrumbs from "../../components/Breadcrumbs.jsx";
import ConfirmDialog from "../../components/ConfirmDialog.jsx";
import PromptDialog from "../../components/PromptDialog.jsx";
import ActionMenu, { ActionMenuItem } from "../../components/ActionMenu.jsx";
import DateRangeFilter from "../../components/DateRangeFilter.jsx";
import Pill from "../../components/Pill.jsx";
import StatCard from "../../components/StatCard.jsx";
import Icon from "../../components/Icon.jsx";

const STATUS_TONE = { pending: "warning", approved: "success", rejected: "danger" };

export default function AdminReviews() {
    const toast = useToast();
    const { data, pagination, isLoading, error, params, setPage, setLimit, setFilter, refetch } = usePaginatedList(reviewsApi.listAllReviews, {});
    const stats = useListStats(reviewsApi.listAllReviews, ["pending", "approved", "rejected"], { dateFrom: params.dateFrom, dateTo: params.dateTo });
    const [deleteTarget, setDeleteTarget] = useState(null);
    const [deleting, setDeleting] = useState(false);
    const [rejectTarget, setRejectTarget] = useState(null);
    const [rejecting, setRejecting] = useState(false);

    const approve = async (id) => {
        try {
            await reviewsApi.approveReview(id);
            refetch();
        } catch (err) {
            toast.error(apiErrorMessage(err));
        }
    };

    const submitReject = async (reason) => {
        setRejecting(true);
        try {
            await reviewsApi.rejectReview(rejectTarget.id, reason);
            setRejectTarget(null);
            refetch();
        } catch (err) {
            toast.error(apiErrorMessage(err));
        } finally {
            setRejecting(false);
        }
    };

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
            <div className="mb-4">
                <h2 className="text-lg font-bold text-[#1f2b47]">Reviews</h2>
                <p className="mt-0.5 text-xs text-[#6b7589]">Moderate course reviews students have posted. Only approved reviews show on the course page.</p>
            </div>

            {stats && (
                <div className="mb-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
                    <StatCard label="Total reviews" value={stats.total} icon={<Icon name="star" />} color="blue" />
                    <StatCard label="Pending" value={stats.pending} icon={<Icon name="clock" />} color="orange" />
                    <StatCard label="Approved" value={stats.approved} icon={<Icon name="checkCircle" />} color="green" />
                    <StatCard label="Rejected" value={stats.rejected} icon={<Icon name="trash" />} color="purple" />
                </div>
            )}

            <div className="mb-4 flex flex-wrap items-center gap-2">
                <select
                    aria-label="Filter by review status"
                    value={params.status || ""}
                    onChange={(e) => setFilter("status", e.target.value || undefined)}
                    className="rounded-full border border-[#e4e7ec] bg-white px-3 py-2 text-sm font-medium text-[#44546b] outline-none focus:border-[#F69133]"
                >
                    <option value="">All statuses</option>
                    <option value="pending">Pending</option>
                    <option value="approved">Approved</option>
                    <option value="rejected">Rejected</option>
                </select>
                <select
                    aria-label="Filter by rating"
                    value={params.rating || ""}
                    onChange={(e) => setFilter("rating", e.target.value || undefined)}
                    className="rounded-full border border-[#e4e7ec] bg-white px-3 py-2 text-sm font-medium text-[#44546b] outline-none focus:border-[#F69133]"
                >
                    <option value="">All ratings</option>
                    {[5, 4, 3, 2, 1].map((n) => (
                        <option key={n} value={n}>
                            {n} star{n === 1 ? "" : "s"}
                        </option>
                    ))}
                </select>
                <DateRangeFilter dateFrom={params.dateFrom} dateTo={params.dateTo} onChange={setFilter} />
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
                                    {review.status === "rejected" && review.rejection_reason && (
                                        <p className="mt-1.5 text-xs text-rose-600">Rejection reason: {review.rejection_reason}</p>
                                    )}
                                </div>
                                <div className="flex shrink-0 items-center gap-2">
                                    <Pill tone={STATUS_TONE[review.status] || "neutral"}>{review.status || "approved"}</Pill>
                                    <ActionMenu tone="admin">
                                        {review.status !== "approved" && <ActionMenuItem onClick={() => approve(review.id)}>Approve</ActionMenuItem>}
                                        {review.status !== "rejected" && (
                                            <ActionMenuItem danger onClick={() => setRejectTarget(review)}>
                                                Reject
                                            </ActionMenuItem>
                                        )}
                                        <ActionMenuItem danger onClick={() => setDeleteTarget(review)}>
                                            Delete
                                        </ActionMenuItem>
                                    </ActionMenu>
                                </div>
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

            <PromptDialog
                tone="admin"
                open={Boolean(rejectTarget)}
                onClose={() => setRejectTarget(null)}
                onSubmit={submitReject}
                busy={rejecting}
                title={rejectTarget ? `Reject ${rejectTarget.student_name}'s review` : "Reject review"}
                label="Reason for rejecting this review (optional)"
            />
        </div>
    );
}
