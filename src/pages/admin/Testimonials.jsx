import { useState } from "react";
import usePaginatedList from "../../hooks/usePaginatedList.js";
import * as testimonialsApi from "../../api/testimonials.js";
import { apiErrorMessage } from "../../api/client.js";
import { useToast } from "../../context/ToastContext.jsx";
import { LoadingSpinner, ErrorState, EmptyState } from "../../components/Feedback.jsx";
import Pagination from "../../components/Pagination.jsx";
import Breadcrumbs from "../../components/Breadcrumbs.jsx";
import PromptDialog from "../../components/PromptDialog.jsx";
import ActionMenu, { ActionMenuItem } from "../../components/ActionMenu.jsx";
import DateRangeFilter from "../../components/DateRangeFilter.jsx";
import SearchFilterBar, { FilterIconButton, useFilterToggle } from "../../components/FilterPanel.jsx";
import Pill from "../../components/Pill.jsx";

const STATUS_TONE = { pending: "warning", approved: "success", rejected: "danger" };

export default function AdminTestimonials() {
    const toast = useToast();
    const { data, pagination, isLoading, error, params, setPage, setLimit, setFilter, refetch } = usePaginatedList(testimonialsApi.listTestimonials, {});
    const [rejectTarget, setRejectTarget] = useState(null);
    const [rejecting, setRejecting] = useState(false);
    const [filtersOpen, setFiltersOpen] = useFilterToggle();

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
            <div className="fade-up relative mb-4 flex items-center justify-between gap-4 overflow-hidden rounded-2xl border border-[#e4e9f5] bg-gradient-to-br from-[#eef2fb] to-[#e4ecfa] px-5 py-4">
                <div>
                    <h2 className="text-2xl font-semibold tracking-tight text-[#1f2b47]">Testimonials</h2>
                    <p className="mt-1 text-sm text-[#6b7589]">Every testimonial students submit from their dashboard. Approved ones appear on the home page.</p>
                </div>
                <img src="/assets/admin/testimonials.png" alt="" className="hidden h-20 w-auto shrink-0 object-contain sm:block" />
            </div>

            <div className="mb-3 flex flex-wrap items-end justify-end gap-3">
                <FilterIconButton open={filtersOpen} onClick={() => setFiltersOpen((v) => !v)} />
            </div>

            <div className="mb-4">
                <SearchFilterBar
                    open={filtersOpen}
                    filters={
                        <>
                            <select
                                aria-label="Filter by testimonial status"
                                value={params.status || ""}
                                onChange={(e) => setFilter("status", e.target.value || undefined)}
                                className="rounded-full border border-[#e4e7ec] bg-white px-3 py-1.5 text-sm font-medium text-[#44546b] outline-none focus:border-[#F69133]"
                            >
                                <option value="">All statuses</option>
                                <option value="pending">Pending</option>
                                <option value="approved">Approved</option>
                                <option value="rejected">Rejected</option>
                            </select>
                            <DateRangeFilter dateFrom={params.dateFrom} dateTo={params.dateTo} onChange={setFilter} />
                        </>
                    }
                />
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
