import { useState } from "react";
import usePaginatedList from "../../hooks/usePaginatedList.js";
import * as instructorsApi from "../../api/instructors.js";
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

export default function InstructorApplications() {
    const toast = useToast();
    const { data, pagination, isLoading, error, params, setPage, setLimit, setFilter, refetch } = usePaginatedList(instructorsApi.listApplications, {});
    const [rejectTarget, setRejectTarget] = useState(null);
    const [rejecting, setRejecting] = useState(false);
    const [viewTarget, setViewTarget] = useState(null);
    const [filtersOpen, setFiltersOpen] = useFilterToggle();

    const approve = async (id) => {
        try {
            await instructorsApi.approveApplication(id);
            setViewTarget(null);
            refetch();
        } catch (err) {
            toast.error(apiErrorMessage(err));
        }
    };

    const submitReject = async (reason) => {
        setRejecting(true);
        try {
            await instructorsApi.rejectApplication(rejectTarget.id, reason);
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
            <Breadcrumbs items={[{ label: "Dashboard", to: "/admin" }, { label: "Instructor applications" }]} />
            <div className="fade-up relative mb-4 flex items-center justify-between gap-4 overflow-hidden rounded-2xl border border-[#e4e9f5] bg-gradient-to-br from-[#eef2fb] to-[#e4ecfa] px-5 py-4">
                <div>
                    <h2 className="text-lg font-bold text-[#1f2b47]">Instructor applications</h2>
                    <p className="mt-0.5 text-xs text-[#6b7589]">Every application to teach on Mentors Academia.</p>
                </div>
                <img src="/assets/admin/instructor-applications.png" alt="" className="hidden h-20 w-auto shrink-0 object-contain sm:block" />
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
                                aria-label="Filter by application status"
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
                <EmptyState title="No applications found" subtitle="Try a different status filter." />
            ) : (
                <div className="overflow-x-auto rounded-xl border border-[#e9ebf1] bg-white">
                    <table className="w-full min-w-[680px] text-left text-sm">
                        <thead>
                            <tr className="border-b border-[#f0f1f5] bg-[#fafbfc] text-xs font-semibold uppercase tracking-wide text-[#8a94a6]">
                                <th className="px-5 py-3">Applicant</th>
                                <th className="px-5 py-3">Qualification</th>
                                <th className="px-5 py-3">Resume</th>
                                <th className="px-5 py-3">Status</th>
                                <th className="px-5 py-3 text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {data.map((app) => (
                                <tr
                                    key={app.id}
                                    className="cursor-pointer border-b border-[#f0f1f5] last:border-0 hover:bg-[#fafbfc]"
                                    onClick={() => setViewTarget(app)}
                                >
                                    <td className="px-5 py-4">
                                        <div className="flex items-center gap-3">
                                            <div className="grid h-10 w-10 shrink-0 place-items-center overflow-hidden rounded-full bg-[#eef1f8] text-sm font-semibold text-[#4a5a85]">
                                                {app.applicant_avatar_url ? (
                                                    <img src={app.applicant_avatar_url} alt="" className="h-full w-full object-cover" />
                                                ) : (
                                                    app.applicant_name?.charAt(0).toUpperCase()
                                                )}
                                            </div>
                                            <div className="min-w-0">
                                                <p className="truncate font-semibold text-[#2c3752]">{app.applicant_name}</p>
                                                <p className="truncate text-xs text-[#8a94a6]">{app.applicant_email}</p>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-5 py-4 text-[#6b7589]">{app.qualification || "—"}</td>
                                    <td className="px-5 py-4">
                                        {app.resume_url ? (
                                            <a href={app.resume_url} target="_blank" rel="noreferrer" className="font-medium text-[#F69133] hover:text-[#e07f22]">
                                                View resume
                                            </a>
                                        ) : (
                                            <span className="text-[#8a94a6]">—</span>
                                        )}
                                    </td>
                                    <td className="px-5 py-4">
                                        <Pill tone={STATUS_TONE[app.status] || "neutral"}>{app.status}</Pill>
                                    </td>
                                    <td className="px-5 py-4 text-right" onClick={(e) => e.stopPropagation()}>
                                        {app.status === "pending" ? (
                                            <ActionMenu tone="admin">
                                                <ActionMenuItem onClick={() => approve(app.id)}>Approve</ActionMenuItem>
                                                <ActionMenuItem danger onClick={() => setRejectTarget(app)}>
                                                    Reject
                                                </ActionMenuItem>
                                            </ActionMenu>
                                        ) : (
                                            <span className="text-xs text-[#8a94a6]">—</span>
                                        )}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
            <Pagination pagination={pagination} onPageChange={setPage} onLimitChange={setLimit} />

            <ApplicationDetailModal
                app={viewTarget}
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
                title={rejectTarget ? `Reject ${rejectTarget.applicant_name}'s application` : "Reject application"}
                label="Reason for rejecting this application (optional)"
            />
        </div>
    );
}

function parseSocials(socials) {
    if (!socials) return {};
    if (typeof socials === "string") {
        try {
            return JSON.parse(socials);
        } catch {
            return {};
        }
    }
    return socials;
}

function ApplicationDetailModal({ app, onClose, onApprove, onReject }) {
    const socials = parseSocials(app?.socials);
    const socialEntries = Object.entries(socials).filter(([, url]) => url);

    return (
        <Modal open={Boolean(app)} onClose={onClose} title="Instructor application" maxWidth="max-w-lg">
            {app && (
                <div>
                    <div className="flex items-center gap-3">
                        <div className="grid h-12 w-12 shrink-0 place-items-center overflow-hidden rounded-full bg-[#eef1f8] text-base font-semibold text-[#4a5a85]">
                            {app.applicant_avatar_url ? (
                                <img src={app.applicant_avatar_url} alt="" className="h-full w-full object-cover" />
                            ) : (
                                app.applicant_name?.charAt(0).toUpperCase()
                            )}
                        </div>
                        <div className="min-w-0">
                            <p className="truncate font-semibold text-[#2c3752]">{app.applicant_name}</p>
                            <p className="truncate text-xs text-[#8a94a6]">{app.applicant_email}</p>
                        </div>
                        <Pill tone={STATUS_TONE[app.status] || "neutral"} className="ml-auto shrink-0">
                            {app.status}
                        </Pill>
                    </div>

                    <dl className="mt-5 space-y-3 text-sm">
                        <div>
                            <dt className="text-xs font-bold uppercase tracking-wide text-[#8a94a6]">Qualification</dt>
                            <dd className="mt-0.5 text-[#44546b]">{app.qualification || "—"}</dd>
                        </div>
                        <div>
                            <dt className="text-xs font-bold uppercase tracking-wide text-[#8a94a6]">Experience</dt>
                            <dd className="mt-0.5 text-[#44546b]">{app.experience || "—"}</dd>
                        </div>
                        <div>
                            <dt className="text-xs font-bold uppercase tracking-wide text-[#8a94a6]">Expertise</dt>
                            <dd className="mt-0.5 text-[#44546b]">{app.expertise || "—"}</dd>
                        </div>
                        {app.bio && (
                            <div>
                                <dt className="text-xs font-bold uppercase tracking-wide text-[#8a94a6]">Bio</dt>
                                <dd className="mt-1 whitespace-pre-wrap rounded-xl bg-[#f6f7fa] p-3 leading-6 text-[#44546b]">{app.bio}</dd>
                            </div>
                        )}
                        <div>
                            <dt className="text-xs font-bold uppercase tracking-wide text-[#8a94a6]">Resume</dt>
                            <dd className="mt-0.5">
                                {app.resume_url ? (
                                    <a href={app.resume_url} target="_blank" rel="noreferrer" className="font-medium text-[#F69133] hover:text-[#e07f22]">
                                        View resume
                                    </a>
                                ) : (
                                    <span className="text-[#8a94a6]">—</span>
                                )}
                            </dd>
                        </div>
                        {socialEntries.length > 0 && (
                            <div>
                                <dt className="text-xs font-bold uppercase tracking-wide text-[#8a94a6]">Links</dt>
                                <dd className="mt-1 flex flex-wrap gap-3">
                                    {socialEntries.map(([platform, url]) => (
                                        <a key={platform} href={url} target="_blank" rel="noreferrer" className="font-medium capitalize text-[#F69133] hover:text-[#e07f22]">
                                            {platform}
                                        </a>
                                    ))}
                                </dd>
                            </div>
                        )}
                        {app.status === "rejected" && app.rejection_reason && (
                            <div>
                                <dt className="text-xs font-bold uppercase tracking-wide text-[#8a94a6]">Rejection reason</dt>
                                <dd className="mt-0.5 text-[#44546b]">{app.rejection_reason}</dd>
                            </div>
                        )}
                    </dl>

                    <div className="mt-6 flex justify-end gap-2">
                        <Button tone="admin" variant="secondary" onClick={onClose}>
                            Close
                        </Button>
                        {app.status === "pending" && (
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
