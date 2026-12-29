import { useState } from "react";
import usePaginatedList from "../../hooks/usePaginatedList.js";
import useListStats from "../../hooks/useListStats.js";
import * as testimonialsApi from "../../api/testimonials.js";
import { apiErrorMessage } from "../../api/client.js";
import { useToast } from "../../context/ToastContext.jsx";
import { LoadingSpinner, ErrorState, EmptyState } from "../../components/Feedback.jsx";
import AdminPagination from "../../components/admin/AdminPagination.jsx";
import PromptDialog from "../../components/PromptDialog.jsx";
import ActionMenu, { ActionMenuItem } from "../../components/ActionMenu.jsx";
import DateRangeFilter from "../../components/DateRangeFilter.jsx";
import AdminChip from "../../components/admin/AdminChip.jsx";
import AdminStatCard from "../../components/admin/AdminStatCard.jsx";
import Icon from "../../components/Icon.jsx";
import { useAdminPageHeader } from "../../layouts/AdminPageHeaderContext.jsx";

const STATUS_TONE = { pending: "warning", approved: "success", rejected: "danger" };

export default function AdminTestimonials() {
    useAdminPageHeader({
        title: "Testimonials",
        description: "Every testimonial students submit from their dashboard. Approved ones appear on the home page.",
        breadcrumb: [{ label: "Dashboard", to: "/admin" }, { label: "Testimonials" }]
    });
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
            {stats && (
                <div className="mb-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
                    <AdminStatCard label="Total testimonials" value={stats.total} icon={<Icon name="chatBubble" />} color="blue" />
                    <AdminStatCard label="Pending" value={stats.pending} icon={<Icon name="clock" />} color="orange" />
                    <AdminStatCard label="Approved" value={stats.approved} icon={<Icon name="checkCircle" />} color="green" />
                    <AdminStatCard label="Rejected" value={stats.rejected} icon={<Icon name="trash" />} color="purple" />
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
                <div className="overflow-hidden rounded-lg border border-[#e3e6ee] bg-white">
                    {/* Table on sm+ screens */}
                    <table className="hidden w-full text-left sm:table">
                        <thead>
                            <tr>
                                <th>Student</th>
                                <th>Rating</th>
                                <th>Message</th>
                                <th>Status</th>
                                <th className="text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {data.map((item) => (
                                <tr key={item.id}>
                                    <td>
                                        <p className="truncate font-semibold text-[#1f2a47]">{item.student_name}</p>
                                        <p className="truncate text-[11px] text-[#5b6478]">{item.student_email}</p>
                                    </td>
                                    <td className="whitespace-nowrap text-[#8a4b00]">
                                        {"★".repeat(item.rating || 0)}
                                        {"☆".repeat(5 - (item.rating || 0))}
                                    </td>
                                    <td className="max-w-[320px] truncate text-[#5b6478]" title={item.message}>
                                        {item.message}
                                    </td>
                                    <td>
                                        <AdminChip tone={STATUS_TONE[item.status] || "neutral"}>{item.status}</AdminChip>
                                    </td>
                                    <td className="text-right">
                                        {item.status === "pending" && (
                                            <ActionMenu tone="admin">
                                                <ActionMenuItem onClick={() => approve(item.id)}>Approve</ActionMenuItem>
                                                <ActionMenuItem danger onClick={() => setRejectTarget(item)}>
                                                    Reject
                                                </ActionMenuItem>
                                            </ActionMenu>
                                        )}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>

                    {/* Stacked cards on mobile */}
                    <div className="divide-y divide-[#f0f1f5] sm:hidden">
                        {data.map((item) => (
                            <div key={item.id} className="p-3">
                                <div className="flex flex-wrap items-start justify-between gap-2">
                                    <div className="flex items-center gap-2">
                                        <div className="grid h-8 w-8 shrink-0 place-items-center overflow-hidden rounded-full bg-[#eef0f6] text-[11px] font-semibold text-[#424b66]">
                                            {item.student_avatar_url ? (
                                                <img src={item.student_avatar_url} alt="" className="h-full w-full object-cover" />
                                            ) : (
                                                item.student_name?.charAt(0).toUpperCase()
                                            )}
                                        </div>
                                        <div className="min-w-0">
                                            <p className="truncate text-[12.5px] font-semibold text-[#1f2a47]">{item.student_name}</p>
                                            <p className="truncate text-[11px] text-[#5b6478]">{item.student_email}</p>
                                        </div>
                                    </div>
                                    <div className="flex shrink-0 items-center gap-2">
                                        <AdminChip tone={STATUS_TONE[item.status] || "neutral"}>{item.status}</AdminChip>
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
                                <p className="mt-2 text-[12.5px] leading-6 text-[#1f2a47]">{item.message}</p>
                            </div>
                        ))}
                    </div>

                    <AdminPagination pagination={pagination} onPageChange={setPage} onLimitChange={setLimit} />
                </div>
            )}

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
