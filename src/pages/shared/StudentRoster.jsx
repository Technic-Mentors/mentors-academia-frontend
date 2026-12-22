import { useState } from "react";
import { useParams, useOutletContext } from "react-router-dom";
import usePaginatedList from "../../hooks/usePaginatedList.js";
import * as enrollmentsApi from "../../api/enrollments.js";
import { apiErrorMessage } from "../../api/client.js";
import { LoadingSpinner, ErrorState, EmptyState } from "../../components/Feedback.jsx";
import Pagination from "../../components/Pagination.jsx";
import Pill from "../../components/Pill.jsx";
import Breadcrumbs from "../../components/Breadcrumbs.jsx";
import PromptDialog from "../../components/PromptDialog.jsx";
import ActionMenu, { ActionMenuItem } from "../../components/ActionMenu.jsx";

const STATUS_TONE = {
    pending: "warning",
    approved: "success",
    completed: "success",
    rejected: "danger",
    cancelled: "neutral"
};

const STATUS_LABEL = {
    pending: "Pending approval",
    approved: "In progress",
    completed: "Completed",
    rejected: "Rejected",
    cancelled: "Cancelled"
};

/**
 * The per-course student roster - shared between the instructor's own course
 * ("/instructor/courses/:courseId/students") and the admin's course oversight
 * ("/admin/courses/:courseId/students", reached from Course review), since
 * the backend already lets admin manage enrollments for any course the same
 * way an instructor manages their own.
 */
export default function StudentRoster({ tone = "default", breadcrumbs }) {
    const routeParams = useParams();
    const outlet = useOutletContext();
    const courseId = outlet?.course?.id ?? routeParams.courseId;
    const fetcher = (params) => enrollmentsApi.listCourseEnrollments(courseId, params);
    const { data, pagination, isLoading, error, params, setPage, setLimit, setFilter, refetch } = usePaginatedList(fetcher, {}, [courseId]);
    const [rejectTarget, setRejectTarget] = useState(null);
    const [rejecting, setRejecting] = useState(false);

    const approve = async (id) => {
        try {
            await enrollmentsApi.approveEnrollment(id);
            refetch();
        } catch (err) {
            alert(apiErrorMessage(err));
        }
    };

    const submitReject = async (reason) => {
        setRejecting(true);
        try {
            await enrollmentsApi.rejectEnrollment(rejectTarget.id, reason);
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
        <div className="max-w-3xl">
            {breadcrumbs && <Breadcrumbs items={breadcrumbs} />}
            <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
                <div>
                    <h2 className={tone === "admin" ? "text-2xl font-semibold tracking-tight text-[#1f2b47]" : "text-lg font-semibold text-[#26392e]"}>Students</h2>
                    <p className={tone === "admin" ? "mt-1 text-sm text-[#6b7589]" : "mt-1 text-sm text-[#7b877d]"}>Everyone enrolled in this course, and how far along they are.</p>
                </div>
                <select
                    aria-label="Filter by status"
                    value={params.status || ""}
                    onChange={(event) => setFilter("status", event.target.value || undefined)}
                    className={
                        tone === "admin"
                            ? "rounded-full border border-[#e4e7ec] bg-white px-4 py-2.5 text-sm font-medium text-[#44546b] outline-none focus:border-[#F69133]"
                            : "rounded-full border border-[#dfe7de] bg-white px-4 py-2.5 text-sm font-medium text-[#536656] outline-none focus:border-[#9ab59b]"
                    }
                >
                    <option value="">All statuses</option>
                    <option value="pending">Pending approval</option>
                    <option value="approved">In progress</option>
                    <option value="completed">Completed</option>
                    <option value="rejected">Rejected</option>
                </select>
            </div>

            {data.length === 0 ? (
                <EmptyState title="No students yet" subtitle="Once someone enrolls, they'll show up here." />
            ) : (
                <div className="space-y-2">
                    {data.map((enrollment) => (
                        <div key={enrollment.id} className="rounded-2xl border border-[#e7ece5] bg-white p-4 sm:p-5">
                            <div className="flex flex-wrap items-center justify-between gap-3">
                                <div className="min-w-0">
                                    <p className="truncate font-semibold text-[#344638]">{enrollment.student_name}</p>
                                    <p className="truncate text-xs text-[#8a948b]">{enrollment.student_email}</p>
                                </div>
                                <div className="flex shrink-0 items-center gap-1">
                                    <Pill tone={STATUS_TONE[enrollment.status]}>{STATUS_LABEL[enrollment.status] || enrollment.status}</Pill>
                                    {enrollment.status === "pending" && (
                                        <ActionMenu tone={tone}>
                                            <ActionMenuItem onClick={() => approve(enrollment.id)}>Approve</ActionMenuItem>
                                            <ActionMenuItem danger onClick={() => setRejectTarget(enrollment)}>
                                                Reject
                                            </ActionMenuItem>
                                        </ActionMenu>
                                    )}
                                </div>
                            </div>

                            {["approved", "completed"].includes(enrollment.status) && (
                                <div className="mt-3">
                                    <div className="mb-1 flex items-center justify-between text-xs text-[#8a948b]">
                                        <span>Progress</span>
                                        <span>{enrollment.percent_complete}%</span>
                                    </div>
                                    <div className="h-1.5 w-full rounded-full bg-[#eef2ed]">
                                        <div className="h-1.5 rounded-full bg-[#52765b]" style={{ width: `${enrollment.percent_complete}%` }} />
                                    </div>
                                </div>
                            )}
                        </div>
                    ))}
                </div>
            )}
            <Pagination pagination={pagination} onPageChange={setPage} onLimitChange={setLimit} />

            <PromptDialog
                tone={tone}
                open={Boolean(rejectTarget)}
                onClose={() => setRejectTarget(null)}
                onSubmit={submitReject}
                busy={rejecting}
                title={rejectTarget ? `Reject ${rejectTarget.student_name}'s enrollment?` : "Reject enrollment"}
                label="Reason (optional) - this is sent to the student"
            />
        </div>
    );
}
