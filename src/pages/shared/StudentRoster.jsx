import { useEffect, useState } from "react";
import { useParams, useOutletContext, useNavigate } from "react-router-dom";
import usePaginatedList from "../../hooks/usePaginatedList.js";
import * as enrollmentsApi from "../../api/enrollments.js";
import * as messagingApi from "../../api/messaging.js";
import { apiErrorMessage } from "../../api/client.js";
import { useToast } from "../../context/ToastContext.jsx";
import { LoadingSpinner, ErrorState, EmptyState } from "../../components/Feedback.jsx";
import Pagination from "../../components/Pagination.jsx";
import Pill from "../../components/Pill.jsx";
import Breadcrumbs from "../../components/Breadcrumbs.jsx";
import PromptDialog from "../../components/PromptDialog.jsx";
import ActionMenu, { ActionMenuItem } from "../../components/ActionMenu.jsx";
import Modal from "../../components/Modal.jsx";
import Icon from "../../components/Icon.jsx";

const STATUS_TONE = {
    pending: "warning",
    approved: "success",
    completed: "success",
    rejected: "danger",
    cancelled: "neutral",
    waitlisted: "warning"
};

const STATUS_LABEL = {
    pending: "Pending approval",
    approved: "In progress",
    completed: "Completed",
    rejected: "Rejected",
    cancelled: "Cancelled",
    waitlisted: "Waitlisted"
};

/**
 * The per-course student roster - shared between the instructor's own course
 * ("/instructor/courses/:courseId/students") and the admin's course oversight
 * ("/admin/courses/:courseId/students", reached from Course review), since
 * the backend already lets admin manage enrollments for any course the same
 * way an instructor manages their own.
 */
export default function StudentRoster({ tone = "default", breadcrumbs }) {
    const toast = useToast();
    const navigate = useNavigate();
    const routeParams = useParams();
    const outlet = useOutletContext();
    const courseId = outlet?.course?.id ?? routeParams.courseId;
    const fetcher = (params) => enrollmentsApi.listCourseEnrollments(courseId, params);
    const { data, pagination, isLoading, error, params, setPage, setLimit, setFilter, refetch } = usePaginatedList(fetcher, {}, [courseId]);
    const [rejectTarget, setRejectTarget] = useState(null);
    const [rejecting, setRejecting] = useState(false);
    const [detailTarget, setDetailTarget] = useState(null);
    const [detail, setDetail] = useState(null);
    const [detailError, setDetailError] = useState("");

    useEffect(() => {
        if (!detailTarget) return;
        setDetail(null);
        setDetailError("");
        enrollmentsApi
            .getEnrollmentProgress(detailTarget.id)
            .then(setDetail)
            .catch((err) => setDetailError(apiErrorMessage(err)));
    }, [detailTarget]);

    const approve = async (id) => {
        try {
            await enrollmentsApi.approveEnrollment(id);
            refetch();
        } catch (err) {
            toast.error(apiErrorMessage(err));
        }
    };

    const message = async (studentId) => {
        try {
            const conversation = await messagingApi.startConversation(courseId, studentId);
            navigate(`/${tone === "admin" ? "admin" : "instructor"}/messages?conversation=${conversation.id}`);
        } catch (err) {
            toast.error(apiErrorMessage(err));
        }
    };

    const submitReject = async (reason) => {
        setRejecting(true);
        try {
            await enrollmentsApi.rejectEnrollment(rejectTarget.id, reason);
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
                        <div
                            key={enrollment.id}
                            onClick={() => setDetailTarget(enrollment)}
                            className="cursor-pointer rounded-2xl border border-[#e7ece5] bg-white p-4 transition hover:-translate-y-0.5 hover:shadow-md hover:shadow-black/5 sm:p-5"
                        >
                            <div className="flex flex-wrap items-center justify-between gap-3">
                                <div className="min-w-0">
                                    <p className="truncate font-semibold text-[#344638]">{enrollment.student_name}</p>
                                    <p className="truncate text-xs text-[#8a948b]">{enrollment.student_email}</p>
                                </div>
                                <div className="flex shrink-0 items-center gap-1" onClick={(e) => e.stopPropagation()}>
                                    <Pill tone={STATUS_TONE[enrollment.status]}>{STATUS_LABEL[enrollment.status] || enrollment.status}</Pill>
                                    {["approved", "completed"].includes(enrollment.status) && (
                                        <button
                                            onClick={() => message(enrollment.student_id)}
                                            title="Message this student"
                                            className="grid h-7 w-7 place-items-center rounded-full text-[#8a948b] hover:bg-[#f5f6f8]"
                                        >
                                            <Icon name="chatBubble" className="h-3.5 w-3.5" />
                                        </button>
                                    )}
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

            <Modal open={Boolean(detailTarget)} onClose={() => setDetailTarget(null)} title={detailTarget?.student_name} maxWidth="max-w-lg">
                {detailTarget && (
                    <div>
                        <div className="flex flex-wrap items-center justify-between gap-3">
                            <p className="text-sm text-[#8a948b]">{detailTarget.student_email}</p>
                            <Pill tone={STATUS_TONE[detailTarget.status]}>{STATUS_LABEL[detailTarget.status] || detailTarget.status}</Pill>
                        </div>

                        {detailError && <p className="mt-4 text-sm font-medium text-rose-600">{detailError}</p>}

                        {!detail && !detailError && <LoadingSpinner />}

                        {detail && (
                            <>
                                <div className="mt-5">
                                    <div className="mb-1 flex items-center justify-between text-xs font-semibold text-[#52765b]">
                                        <span>Course progress</span>
                                        <span>{detail.percentComplete}%</span>
                                    </div>
                                    <div className="h-2 w-full rounded-full bg-[#eef2ed]">
                                        <div className="h-2 rounded-full bg-[#52765b]" style={{ width: `${detail.percentComplete}%` }} />
                                    </div>
                                    {detail.requiredMinutes != null && (
                                        <p className="mt-2 text-xs text-[#8a948b]">
                                            Study time: {Math.round(detail.timeSpentMinutes || 0)} / {detail.requiredMinutes} minutes
                                        </p>
                                    )}
                                </div>

                                <p className="mb-2 mt-5 text-xs font-bold uppercase tracking-wide text-[#8a94a6]">Lessons</p>
                                <ul className="max-h-72 space-y-1 overflow-y-auto">
                                    {detail.lessons.map((lesson) => (
                                        <li
                                            key={lesson.lesson_id}
                                            className="flex items-center gap-2.5 rounded-lg px-2 py-2 text-sm hover:bg-[#f8faf7]"
                                        >
                                            <span
                                                className={`grid h-6 w-6 shrink-0 place-items-center rounded-full text-[11px] font-bold ${
                                                    lesson.status === "completed" ? "bg-[#52765b] text-white" : "bg-[#eef2ed] text-[#6b7a6d]"
                                                }`}
                                            >
                                                {lesson.status === "completed" ? "✓" : "·"}
                                            </span>
                                            <span className={`min-w-0 flex-1 truncate ${lesson.status === "completed" ? "text-[#344638]" : "text-[#8a948b]"}`}>
                                                {lesson.title}
                                                {lesson.has_quiz && (
                                                    <span className="ml-1.5" title="Has a quiz">
                                                        <Icon name="quiz" className="inline h-3 w-3 text-[#8a94a6]" />
                                                    </span>
                                                )}
                                            </span>
                                            {lesson.completed_at && (
                                                <span className="shrink-0 text-xs text-[#8a948b]">{new Date(lesson.completed_at).toLocaleDateString()}</span>
                                            )}
                                        </li>
                                    ))}
                                </ul>
                            </>
                        )}
                    </div>
                )}
            </Modal>
        </div>
    );
}
