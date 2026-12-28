import { useState } from "react";
import usePaginatedList from "../../hooks/usePaginatedList.js";
import * as refundsApi from "../../api/refunds.js";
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
import Modal from "../../components/Modal.jsx";
import Button from "../../components/Button.jsx";

const STATUS_TONE = { pending: "warning", approved: "success", rejected: "danger" };

export default function Refunds() {
    const toast = useToast();
    const { data, pagination, isLoading, error, params, setPage, setLimit, setFilter, refetch } = usePaginatedList(refundsApi.listRefundRequests, {});
    const [rejectTarget, setRejectTarget] = useState(null);
    const [rejecting, setRejecting] = useState(false);
    const [viewTarget, setViewTarget] = useState(null);
    const [filtersOpen, setFiltersOpen] = useFilterToggle();

    const approve = async (id) => {
        try {
            await refundsApi.approveRefundRequest(id);
            setViewTarget(null);
            refetch();
        } catch (err) {
            toast.error(apiErrorMessage(err));
        }
    };

    const submitReject = async (reason) => {
        if (!reason) {
            toast.error("Give a reason for rejecting this refund request");
            return;
        }
        setRejecting(true);
        try {
            await refundsApi.rejectRefundRequest(rejectTarget.id, reason);
            setRejectTarget(null);
            setViewTarget(null);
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
            <Breadcrumbs items={[{ label: "Dashboard", to: "/admin" }, { label: "Refunds" }]} />
            <div className="fade-up relative mb-4 flex items-center justify-between gap-4 overflow-hidden rounded-2xl border border-[#e4e9f5] bg-gradient-to-br from-[#eef2fb] to-[#e4ecfa] px-5 py-4">
                <div>
                    <h2 className="text-lg font-bold text-[#1f2b47]">Refunds</h2>
                    <p className="mt-0.5 text-xs text-[#6b7589]">Refund requests students have submitted for approved, paid enrollments.</p>
                </div>
                <img src="/assets/admin/payments.png" alt="" className="hidden h-20 w-auto shrink-0 object-contain sm:block" />
            </div>

            <div className="mb-4 flex flex-wrap items-center justify-end gap-3">
                <FilterIconButton open={filtersOpen} onClick={() => setFiltersOpen((v) => !v)} />
            </div>

            <div className="mb-4">
                <SearchFilterBar
                    open={filtersOpen}
                    filters={
                        <>
                            <select
                                aria-label="Filter by refund status"
                                value={params.status || ""}
                                onChange={(e) => setFilter("status", e.target.value || undefined)}
                                className="rounded-full border border-[#e4e7ec] bg-white px-3 py-1.5 text-xs font-semibold text-[#44546b] outline-none focus:border-[#F69133]"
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
                <EmptyState title="No refund requests found" subtitle="Try a different filter, or check back once a student requests one." />
            ) : (
                <div className="overflow-x-auto rounded-xl border border-[#e9ebf1] bg-white">
                    <table className="w-full min-w-[760px] text-left text-sm">
                        <thead>
                            <tr className="border-b border-[#f0f1f5] bg-[#fafbfc] text-xs font-semibold uppercase tracking-wide text-[#8a94a6]">
                                <th className="px-5 py-3">Student</th>
                                <th className="px-5 py-3">Course</th>
                                <th className="px-5 py-3">Price</th>
                                <th className="px-5 py-3">Reason</th>
                                <th className="px-5 py-3">Requested</th>
                                <th className="px-5 py-3">Status</th>
                                <th className="px-5 py-3 text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {data.map((row) => (
                                <tr
                                    key={row.id}
                                    className="cursor-pointer border-b border-[#f0f1f5] last:border-0 hover:bg-[#fafbfc]"
                                    onClick={() => setViewTarget(row)}
                                >
                                    <td className="px-5 py-4">
                                        <p className="truncate font-semibold text-[#2c3752]">{row.student_name}</p>
                                        <p className="truncate text-xs text-[#8a94a6]">{row.student_email}</p>
                                    </td>
                                    <td className="px-5 py-4 text-[#6b7589]">{row.course_title}</td>
                                    <td className="px-5 py-4 text-[#6b7589]">{row.course_price ? `Rs. ${Number(row.course_price).toLocaleString()}` : "—"}</td>
                                    <td className="px-5 py-4 max-w-[220px] truncate text-[#6b7589]" title={row.reason}>
                                        {row.reason}
                                    </td>
                                    <td className="px-5 py-4 text-[#6b7589]">
                                        {row.created_at ? new Date(row.created_at).toLocaleDateString(undefined, { day: "2-digit", month: "short", year: "numeric" }) : "—"}
                                    </td>
                                    <td className="px-5 py-4">
                                        <Pill tone={STATUS_TONE[row.status] || "neutral"}>{row.status}</Pill>
                                    </td>
                                    <td className="px-5 py-4 text-right" onClick={(e) => e.stopPropagation()}>
                                        {row.status === "pending" ? (
                                            <ActionMenu tone="admin">
                                                <ActionMenuItem onClick={() => approve(row.id)}>Approve</ActionMenuItem>
                                                <ActionMenuItem danger onClick={() => setRejectTarget(row)}>
                                                    Reject
                                                </ActionMenuItem>
                                            </ActionMenu>
                                        ) : (
                                            <span className="text-xs text-[#8a94a6]">
                                                {row.status === "rejected" && row.rejection_reason ? row.rejection_reason : "—"}
                                            </span>
                                        )}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
            <Pagination pagination={pagination} onPageChange={setPage} onLimitChange={setLimit} />

            <RefundDetailModal
                refund={viewTarget}
                onClose={() => setViewTarget(null)}
                onApprove={() => approve(viewTarget.id)}
                onReject={() => setRejectTarget(viewTarget)}
            />

            <PromptDialog
                tone="admin"
                open={Boolean(rejectTarget)}
                onClose={() => setRejectTarget(null)}
                onSubmit={submitReject}
                busy={rejecting}
                required
                title={rejectTarget ? `Reject ${rejectTarget.student_name}'s refund request` : "Reject refund request"}
                label="Reason for rejecting this refund request"
            />
        </div>
    );
}

function RefundDetailModal({ refund, onClose, onApprove, onReject }) {
    return (
        <Modal open={Boolean(refund)} onClose={onClose} title="Refund request" maxWidth="max-w-lg">
            {refund && (
                <div>
                    <div className="flex items-center gap-3">
                        <div className="min-w-0">
                            <p className="truncate font-semibold text-[#2c3752]">{refund.student_name}</p>
                            <p className="truncate text-xs text-[#8a94a6]">{refund.student_email}</p>
                        </div>
                        <Pill tone={STATUS_TONE[refund.status] || "neutral"} className="ml-auto shrink-0">
                            {refund.status}
                        </Pill>
                    </div>

                    <dl className="mt-5 space-y-3 text-sm">
                        <div>
                            <dt className="text-xs font-bold uppercase tracking-wide text-[#8a94a6]">Course</dt>
                            <dd className="mt-0.5 text-[#44546b]">
                                {refund.course_title}
                                {refund.course_price ? ` · Rs. ${Number(refund.course_price).toLocaleString()}` : ""}
                            </dd>
                        </div>
                        <div>
                            <dt className="text-xs font-bold uppercase tracking-wide text-[#8a94a6]">Requested</dt>
                            <dd className="mt-0.5 text-[#44546b]">
                                {refund.created_at ? new Date(refund.created_at).toLocaleString() : "—"}
                            </dd>
                        </div>
                        <div>
                            <dt className="text-xs font-bold uppercase tracking-wide text-[#8a94a6]">Reason</dt>
                            <dd className="mt-1 whitespace-pre-wrap rounded-xl bg-[#f6f7fa] p-3 leading-6 text-[#44546b]">{refund.reason}</dd>
                        </div>
                        {refund.status === "rejected" && refund.rejection_reason && (
                            <div>
                                <dt className="text-xs font-bold uppercase tracking-wide text-[#8a94a6]">Rejection reason</dt>
                                <dd className="mt-0.5 text-[#44546b]">{refund.rejection_reason}</dd>
                            </div>
                        )}
                        {refund.reviewed_at && (
                            <div>
                                <dt className="text-xs font-bold uppercase tracking-wide text-[#8a94a6]">Reviewed</dt>
                                <dd className="mt-0.5 text-[#44546b]">{new Date(refund.reviewed_at).toLocaleString()}</dd>
                            </div>
                        )}
                    </dl>

                    <div className="mt-6 flex justify-end gap-2">
                        <Button tone="admin" variant="secondary" onClick={onClose}>
                            Close
                        </Button>
                        {refund.status === "pending" && (
                            <>
                                <Button tone="admin" variant="danger" onClick={onReject}>
                                    Reject
                                </Button>
                                <Button tone="admin" onClick={onApprove}>
                                    Approve
                                </Button>
                            </>
                        )}
                    </div>
                </div>
            )}
        </Modal>
    );
}
