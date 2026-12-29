import { useState } from "react";
import usePaginatedList from "../../hooks/usePaginatedList.js";
import useListStats from "../../hooks/useListStats.js";
import * as reviewsApi from "../../api/reviews.js";
import { apiErrorMessage } from "../../api/client.js";
import { useToast } from "../../context/ToastContext.jsx";
import { LoadingSpinner, ErrorState, EmptyState } from "../../components/Feedback.jsx";
import AdminPagination from "../../components/admin/AdminPagination.jsx";
import ConfirmDialog from "../../components/ConfirmDialog.jsx";
import PromptDialog from "../../components/PromptDialog.jsx";
import ActionMenu, { ActionMenuItem } from "../../components/ActionMenu.jsx";
import DateRangeFilter from "../../components/DateRangeFilter.jsx";
import AdminChip from "../../components/admin/AdminChip.jsx";
import AdminStatCard from "../../components/admin/AdminStatCard.jsx";
import Icon from "../../components/Icon.jsx";
import { useAdminPageHeader } from "../../layouts/AdminPageHeaderContext.jsx";

const STATUS_TONE = { pending: "warning", approved: "success", rejected: "danger" };

export default function AdminReviews() {
    useAdminPageHeader({
        title: "Reviews",
        description: "Moderate course reviews students have posted. Only approved reviews show on the course page.",
        breadcrumb: [{ label: "Dashboard", to: "/admin" }, { label: "Reviews" }]
    });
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
            {stats && (
                <div className="mb-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
                    <AdminStatCard label="Total reviews" value={stats.total} icon={<Icon name="star" />} color="blue" />
                    <AdminStatCard label="Pending" value={stats.pending} icon={<Icon name="clock" />} color="orange" />
                    <AdminStatCard label="Approved" value={stats.approved} icon={<Icon name="checkCircle" />} color="green" />
                    <AdminStatCard label="Rejected" value={stats.rejected} icon={<Icon name="trash" />} color="purple" />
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
                <div className="overflow-hidden rounded-lg border border-[#e3e6ee] bg-white">
                    {/* Table on sm+ screens */}
                    <table className="hidden w-full text-left sm:table">
                        <thead>
                            <tr>
                                <th>Student</th>
                                <th>Course</th>
                                <th>Rating</th>
                                <th>Comment</th>
                                <th>Date</th>
                                <th>Status</th>
                                <th className="text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {data.map((review) => (
                                <tr key={review.id}>
                                    <td>
                                        <p className="truncate font-semibold text-[#1f2a47]">{review.student_name}</p>
                                        <p className="truncate text-[11px] text-[#5b6478]">{review.student_email}</p>
                                    </td>
                                    <td className="max-w-[180px] truncate text-[#1f2a47]">{review.course_title}</td>
                                    <td className="text-[#8a4b00]">★ {review.rating}</td>
                                    <td className="max-w-[240px] truncate text-[#5b6478]" title={review.comment || ""}>
                                        {review.comment || "—"}
                                    </td>
                                    <td className="whitespace-nowrap text-[#5b6478]">
                                        {new Date(review.created_at).toLocaleDateString()}
                                        {review.updated_at && review.updated_at !== review.created_at ? " · edited" : ""}
                                    </td>
                                    <td>
                                        <AdminChip tone={STATUS_TONE[review.status] || "neutral"}>{review.status || "approved"}</AdminChip>
                                    </td>
                                    <td className="text-right">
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
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>

                    {/* Stacked cards on mobile */}
                    <div className="divide-y divide-[#f0f1f5] sm:hidden">
                        {data.map((review) => (
                            <div key={review.id} className="p-3">
                                <div className="flex items-start justify-between gap-3">
                                    <div className="min-w-0">
                                        <p className="truncate text-[12.5px] font-semibold text-[#1f2a47]">
                                            {review.student_name} <span className="ml-1 font-normal text-[#5b6478]">· {review.student_email}</span>
                                        </p>
                                        <p className="text-[11px] text-[#5b6478]">
                                            {review.course_title} · <span className="text-[#8a4b00]">★ {review.rating}</span>
                                        </p>
                                        {review.comment && <p className="mt-1 text-[12.5px] text-[#1f2a47]">{review.comment}</p>}
                                        <p className="mt-1 text-[11px] text-[#5b6478]">
                                            {new Date(review.created_at).toLocaleDateString()}
                                            {review.updated_at && review.updated_at !== review.created_at ? " · edited" : ""}
                                        </p>
                                        {review.status === "rejected" && review.rejection_reason && (
                                            <p className="mt-1 text-[11px] text-rose-600">Rejection reason: {review.rejection_reason}</p>
                                        )}
                                    </div>
                                    <div className="flex shrink-0 items-center gap-2">
                                        <AdminChip tone={STATUS_TONE[review.status] || "neutral"}>{review.status || "approved"}</AdminChip>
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

                    <AdminPagination pagination={pagination} onPageChange={setPage} onLimitChange={setLimit} />
                </div>
            )}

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
