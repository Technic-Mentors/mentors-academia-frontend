import { useState } from "react";
import usePaginatedList from "../../hooks/usePaginatedList.js";
import * as instructorsApi from "../../api/instructors.js";
import { apiErrorMessage } from "../../api/client.js";
import { LoadingSpinner, ErrorState, EmptyState } from "../../components/Feedback.jsx";
import Pagination from "../../components/Pagination.jsx";
import Button from "../../components/Button.jsx";
import Breadcrumbs from "../../components/Breadcrumbs.jsx";
import PromptDialog from "../../components/PromptDialog.jsx";

export default function InstructorApplications() {
    const fetcher = (params) => instructorsApi.listApplications({ ...params, status: "pending" });
    const { data, pagination, isLoading, error, setPage, setLimit, refetch } = usePaginatedList(fetcher, {});
    const [rejectTarget, setRejectTarget] = useState(null);
    const [rejecting, setRejecting] = useState(false);

    const approve = async (id) => {
        try {
            await instructorsApi.approveApplication(id);
            refetch();
        } catch (err) {
            alert(apiErrorMessage(err));
        }
    };

    const submitReject = async (reason) => {
        setRejecting(true);
        try {
            await instructorsApi.rejectApplication(rejectTarget.id, reason);
            setRejectTarget(null);
            refetch();
        } catch (err) {
            alert(apiErrorMessage(err));
        } finally {
            setRejecting(false);
        }
    };

    if (isLoading) return <LoadingSpinner />;
    if (error) return <ErrorState message={error} onRetry={refetch} />;

    return (
        <div>
            <Breadcrumbs items={[{ label: "Dashboard", to: "/admin" }, { label: "Instructor applications" }]} />
            <div className="mb-5">
                <h2 className="text-2xl font-semibold tracking-tight text-[#1f2b47]">Instructor applications</h2>
                <p className="mt-1 text-sm text-[#6b7589]">Review pending applications to teach on Mentors Academia.</p>
            </div>

            {data.length === 0 ? (
                <EmptyState title="No pending applications" />
            ) : (
                <div className="overflow-x-auto rounded-2xl border border-[#e9ebf1] bg-white">
                    <table className="w-full min-w-[680px] text-left text-sm">
                        <thead>
                            <tr className="border-b border-[#f0f1f5] bg-[#fafbfc] text-xs font-semibold uppercase tracking-wide text-[#8a94a6]">
                                <th className="px-5 py-3">Applicant</th>
                                <th className="px-5 py-3">Qualification</th>
                                <th className="px-5 py-3">Resume</th>
                                <th className="px-5 py-3 text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {data.map((app) => (
                                <tr key={app.id} className="border-b border-[#f0f1f5] last:border-0 hover:bg-[#fafbfc]">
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
                                        <div className="flex justify-end gap-2">
                                            <Button tone="admin" onClick={() => approve(app.id)}>
                                                Approve
                                            </Button>
                                            <Button tone="admin" variant="secondary" onClick={() => setRejectTarget(app)}>
                                                Reject
                                            </Button>
                                        </div>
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
                title={rejectTarget ? `Reject ${rejectTarget.applicant_name}'s application` : "Reject application"}
                label="Reason for rejecting this application (optional)"
            />
        </div>
    );
}
