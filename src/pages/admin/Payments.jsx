import { useState } from "react";
import { Link } from "react-router-dom";
import usePaginatedList from "../../hooks/usePaginatedList.js";
import * as paymentsApi from "../../api/payments.js";
import { apiErrorMessage } from "../../api/client.js";
import { useToast } from "../../context/ToastContext.jsx";
import { LoadingSpinner, ErrorState, EmptyState } from "../../components/Feedback.jsx";
import Pagination from "../../components/Pagination.jsx";
import Breadcrumbs from "../../components/Breadcrumbs.jsx";
import PromptDialog from "../../components/PromptDialog.jsx";
import Modal from "../../components/Modal.jsx";
import ActionMenu, { ActionMenuItem } from "../../components/ActionMenu.jsx";
import DateRangeFilter from "../../components/DateRangeFilter.jsx";
import SearchFilterBar, { FilterIconButton, useFilterToggle } from "../../components/FilterPanel.jsx";
import Pill from "../../components/Pill.jsx";

const STATUS_TONE = { pending: "warning", approved: "success", rejected: "danger", refunded: "neutral" };

export default function Payments() {
    const toast = useToast();
    const { data, pagination, isLoading, error, params, setPage, setLimit, setFilter, refetch } = usePaginatedList(paymentsApi.listPayments, {});
    const [rejectTarget, setRejectTarget] = useState(null);
    const [rejecting, setRejecting] = useState(false);
    const [proofPreview, setProofPreview] = useState(null);
    const [filtersOpen, setFiltersOpen] = useFilterToggle();

    const approve = async (id) => {
        try {
            await paymentsApi.approvePayment(id);
            refetch();
        } catch (err) {
            toast.error(apiErrorMessage(err));
        }
    };

    const submitReject = async (reason) => {
        if (!reason) {
            toast.error("Give a reason for rejecting this payment");
            return;
        }
        setRejecting(true);
        try {
            await paymentsApi.rejectPayment(rejectTarget.id, reason);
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
            <Breadcrumbs items={[{ label: "Dashboard", to: "/admin" }, { label: "Payments" }]} />
            <div className="fade-up relative mb-4 flex items-center justify-between gap-4 overflow-hidden rounded-2xl border border-[#e4e9f5] bg-gradient-to-br from-[#eef2fb] to-[#e4ecfa] px-5 py-4">
                <div>
                    <h2 className="text-lg font-bold text-[#1f2b47]">Payments</h2>
                    <p className="mt-0.5 text-xs text-[#6b7589]">Every payment proof students have uploaded for paid courses.</p>
                </div>
                <img src="/assets/admin/payments.png" alt="" className="hidden h-20 w-auto shrink-0 object-contain sm:block" />
            </div>

            <div className="mb-4 flex flex-wrap items-center justify-end gap-3">
                <Link to="/admin/payment-settings" className="text-sm font-semibold text-[#F69133] hover:text-[#e07f22]">
                    Payment settings →
                </Link>
                <FilterIconButton open={filtersOpen} onClick={() => setFiltersOpen((v) => !v)} />
            </div>

            <div className="mb-4">
                <SearchFilterBar
                    open={filtersOpen}
                    filters={
                        <>
                            <select
                                aria-label="Filter by payment status"
                                value={params.status || ""}
                                onChange={(e) => setFilter("status", e.target.value || undefined)}
                                className="rounded-full border border-[#e4e7ec] bg-white px-3 py-1.5 text-xs font-semibold text-[#44546b] outline-none focus:border-[#F69133]"
                            >
                                <option value="">All statuses</option>
                                <option value="pending">Pending</option>
                                <option value="approved">Approved</option>
                                <option value="rejected">Rejected</option>
                                <option value="refunded">Refunded</option>
                            </select>
                            <DateRangeFilter dateFrom={params.dateFrom} dateTo={params.dateTo} onChange={setFilter} />
                        </>
                    }
                />
            </div>

            {data.length === 0 ? (
                <EmptyState title="No payments found" subtitle="Try a different filter, or check back once a student pays for a course." />
            ) : (
                <div className="overflow-x-auto rounded-xl border border-[#e9ebf1] bg-white">
                    <table className="w-full min-w-[720px] text-left text-sm">
                        <thead>
                            <tr className="border-b border-[#f0f1f5] bg-[#fafbfc] text-xs font-semibold uppercase tracking-wide text-[#8a94a6]">
                                <th className="px-5 py-3">Student</th>
                                <th className="px-5 py-3">Course</th>
                                <th className="px-5 py-3">Price</th>
                                <th className="px-5 py-3">Proof</th>
                                <th className="px-5 py-3">Submitted</th>
                                <th className="px-5 py-3">Status</th>
                                <th className="px-5 py-3 text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {data.map((row) => (
                                <tr key={row.id} className="border-b border-[#f0f1f5] last:border-0 hover:bg-[#fafbfc]">
                                    <td className="px-5 py-4">
                                        <p className="truncate font-semibold text-[#2c3752]">{row.student_name}</p>
                                        <p className="truncate text-xs text-[#8a94a6]">{row.student_email}</p>
                                    </td>
                                    <td className="px-5 py-4 text-[#6b7589]">{row.course_title}</td>
                                    <td className="px-5 py-4 text-[#6b7589]">{row.course_price ? `Rs. ${Number(row.course_price).toLocaleString()}` : "—"}</td>
                                    <td className="px-5 py-4">
                                        {row.payment_proof_url ? (
                                            <button
                                                onClick={() => setProofPreview(row)}
                                                className="font-medium text-[#F69133] hover:text-[#e07f22]"
                                            >
                                                View proof
                                            </button>
                                        ) : (
                                            <span className="text-[#8a94a6]">—</span>
                                        )}
                                    </td>
                                    <td className="px-5 py-4 text-[#6b7589]">
                                        {row.created_at ? new Date(row.created_at).toLocaleDateString(undefined, { day: "2-digit", month: "short", year: "numeric" }) : "—"}
                                    </td>
                                    <td className="px-5 py-4">
                                        <Pill tone={STATUS_TONE[row.payment_status] || "neutral"}>{row.payment_status}</Pill>
                                    </td>
                                    <td className="px-5 py-4 text-right">
                                        {row.payment_status === "pending" ? (
                                            <ActionMenu tone="admin">
                                                <ActionMenuItem onClick={() => approve(row.id)}>Approve</ActionMenuItem>
                                                <ActionMenuItem danger onClick={() => setRejectTarget(row)}>
                                                    Reject
                                                </ActionMenuItem>
                                            </ActionMenu>
                                        ) : (
                                            <span className="text-xs text-[#8a94a6]">
                                                {row.payment_status === "rejected" && row.payment_rejection_reason ? row.payment_rejection_reason : "—"}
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

            <PromptDialog
                tone="admin"
                open={Boolean(rejectTarget)}
                onClose={() => setRejectTarget(null)}
                onSubmit={submitReject}
                busy={rejecting}
                required
                title={rejectTarget ? `Reject ${rejectTarget.student_name}'s payment` : "Reject payment"}
                label="Reason for rejecting this payment"
            />

            <Modal open={Boolean(proofPreview)} onClose={() => setProofPreview(null)} title="View Proof" maxWidth="max-w-2xl">
                {proofPreview && (
                    <>
                        <img src={proofPreview.payment_proof_url} alt="Payment proof" className="w-full rounded-xl border border-[#e9ebf1] object-contain" />
                        <div className="mt-4 flex justify-center">
                            <a
                                href={proofPreview.payment_proof_url}
                                download
                                target="_blank"
                                rel="noreferrer"
                                className="inline-flex items-center gap-2 rounded-full bg-[#2541a8] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#1c3488]"
                            >
                                ⬇ Download
                            </a>
                        </div>
                    </>
                )}
            </Modal>
        </div>
    );
}
