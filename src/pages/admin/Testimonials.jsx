import { useState } from "react";
import usePaginatedList from "../../hooks/usePaginatedList.js";
import useListStats from "../../hooks/useListStats.js";
import * as testimonialsApi from "../../api/testimonials.js";
import { apiErrorMessage } from "../../api/client.js";
import { useToast } from "../../context/ToastContext.jsx";
import { LoadingSpinner, ErrorState, EmptyState } from "../../components/Feedback.jsx";
import Pagination from "../../components/Pagination.jsx";
import Breadcrumbs from "../../components/Breadcrumbs.jsx";
import PromptDialog from "../../components/PromptDialog.jsx";
import ActionMenu, { ActionMenuItem } from "../../components/ActionMenu.jsx";
import DateRangeFilter from "../../components/DateRangeFilter.jsx";
import Pill from "../../components/Pill.jsx";
import StatCard from "../../components/StatCard.jsx";
import Icon from "../../components/Icon.jsx";

const STATUS_TONE = { pending: "warning", approved: "success", rejected: "danger" };

export default function AdminTestimonials() {
    const toast = useToast();
    const { data, pagination, isLoading, error, params, setPage, setLimit, setFilter, refetch } = usePaginatedList(testimonialsApi.listTestimonials, {});
    const stats = useListStats(testimonialsApi.listTestimonials, ["pending", "approved", "rejected"], { dateFrom: params.dateFrom, dateTo: params.dateTo });
    const [rejectTarget, setRejectTarget] = useState(null);
    const [rejecting, setRejecting] = useState(false);

    const approve = async (id) => {
        try {
            await testimonialsApi.approveTestimonial(id);
            refetch();
        } catch (err) {
            toast.error(apiErrorMessage(err));
        }
    };

    const submitReject = async (reason) => {
        setRejecting(true);
        try {
            await testimonialsApi.rejectTestimonial(rejectTarget.id, reason);
            setRejectTarget(null);
            refetch();
        } catch (err) {
            toast.error(apiErrorMessage(err));
        } finally {
            setRejecting(false);
        }
    };

    if (isLoading) return <LoadingSpinner />;
    if (error) return <ErrorState message={error} onRetry={refetch} />;

    return (
        <div>
            <Breadcrumbs items={[{ label: "Dashboard", to: "/admin" }, { label: "Testimonials" }]} />
            <div className="mb-4">
                <h2 className="text-lg font-bold text-[#1f2b47]">Testimonials</h2>
                <p className="mt-0.5 text-xs text-[#6b7589]">Every testimonial students submit from their dashboard. Approved ones appear on the home page.</p>
            </div>

            {stats && (
                <div className="mb-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
                    <StatCard label="Total testimonials" value={stats.total} icon={<Icon name="chatBubble" />} color="blue" />
                    <StatCard label="Pending" value={stats.pending} icon={<Icon name="clock" />} color="orange" />
                    <StatCard label="Approved" value={stats.approved} icon={<Icon name="checkCircle" />} color="green" />
                    <StatCard label="Rejected" value={stats.rejected} icon={<Icon name="trash" />} color="purple" />
                </div>
            )}

            <div className="mb-4 flex flex-wrap items-center gap-2">
                <select
                    aria-label="Filter by testimonial status"
                    value={params.status || ""}
                    onChange={(e) => setFilter("status", e.target.value || undefined)}
                    className="rounded-full border border-[#e4e7ec] bg-white px-3 py-2 text-sm font-medium text-[#44546b] outline-none focus:border-[#F69133]"
                >
                    <option value="">All statuses</option>
                    <option value="pending">Pending</option>
                    <option value="approved">Approved</option>
                    <option value="rejected">Rejected</option>
                </select>
                <DateRangeFilter dateFrom={params.dateFrom} dateTo={params.dateTo} onChange={setFilter} />
            </div>

            {data.length === 0 ? (
                <EmptyState title="No testimonials found" subtitle="Try a different status filter." />
            ) : (
                <div className="space-y-3">
                    {data.map((item) => (
                        <div key={item.id} className="rounded-xl border border-[#e9ebf1] bg-white p-5">
                            <div className="flex flex-wrap items-start justify-between gap-3">
                                <div className="flex items-center gap-3">
                                    <div className="grid h-10 w-10 shrink-0 place-items-center overflow-hidden rounded-full bg-[#eef1f8] text-sm font-semibold text-[#4a5a85]">
                                        {item.student_avatar_url ? (
                                            <img src={item.student_avatar_url} alt="" className="h-full w-full object-cover" />
                                        ) : (
                                            item.student_name?.charAt(0).toUpperCase()
                                        )}
                                    </div>
                                    <div className="min-w-0">
                                        <p className="truncate font-semibold text-[#2c3752]">{item.student_name}</p>
                                        <p className="truncate text-xs text-[#8a94a6]">{item.student_email}</p>
                                    </div>
                                </div>
                                <div className="flex shrink-0 items-center gap-2">
                                    <span className="text-sm font-semibold text-[#F69133]">
                                        {"★".repeat(item.rating || 0)}
                                        {"☆".repeat(5 - (item.rating || 0))}
                                    </span>
                                    <Pill tone={STATUS_TONE[item.status] || "neutral"}>{item.status}</Pill>
                                    {item.status === "pending" && (
                                        <ActionMenu tone="admin">
                                            <ActionMenuItem onClick={() => approve(item.id)}>Approve</ActionMenuItem>
                                            <ActionMenuItem danger onClick={() => setRejectTarget(item)}>
                                                Reject
                                            </ActionMenuItem>
                                        </ActionMenu>
                                    )}
                                </div>
                            </div>
                            <p className="mt-3 text-sm leading-6 text-[#44546b]">{item.message}</p>
                        </div>
                    ))}
                </div>
            )}
            <Pagination pagination={pagination} onPageChange={setPage} onLimitChange={setLimit} />

            <PromptDialog
                tone="admin"
                open={Boolean(rejectTarget)}
                onClose={() => setRejectTarget(null)}
                onSubmit={submitReject}
                busy={rejecting}
                title={rejectTarget ? `Reject ${rejectTarget.student_name}'s testimonial` : "Reject testimonial"}
                label="Reason for rejecting this testimonial (optional)"
            />
        </div>
    );
}
