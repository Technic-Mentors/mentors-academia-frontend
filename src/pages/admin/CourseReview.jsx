import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import usePaginatedList from "../../hooks/usePaginatedList.js";
import useListStats from "../../hooks/useListStats.js";
import * as coursesApi from "../../api/courses.js";
import { apiErrorMessage } from "../../api/client.js";
import { useToast } from "../../context/ToastContext.jsx";
import { LoadingSpinner, ErrorState, EmptyState } from "../../components/Feedback.jsx";
import Pagination from "../../components/Pagination.jsx";
import Modal from "../../components/Modal.jsx";
import Breadcrumbs from "../../components/Breadcrumbs.jsx";
import Pill from "../../components/Pill.jsx";
import PromptDialog from "../../components/PromptDialog.jsx";
import ActionMenu, { ActionMenuItem } from "../../components/ActionMenu.jsx";
import CourseForm from "../../components/CourseForm.jsx";
import DateRangeFilter from "../../components/DateRangeFilter.jsx";
import StatCard from "../../components/StatCard.jsx";
import Icon from "../../components/Icon.jsx";

const STATUS_TONE = {
    draft: "neutral",
    pending_review: "warning",
    published: "success",
    rejected: "danger",
    archived: "neutral"
};

const NEXT_STATUSES = {
    draft: ["pending_review"],
    rejected: ["pending_review"],
    pending_review: ["published", "rejected"],
    published: ["archived"],
    archived: ["published"]
};

export default function CourseReview() {
    const navigate = useNavigate();
    const toast = useToast();
    const [editing, setEditing] = useState(null);
    const [rejectTarget, setRejectTarget] = useState(null);
    const [rejecting, setRejecting] = useState(false);
    const [search, setSearch] = useState("");
    const [addingCourse, setAddingCourse] = useState(false);
    const fetcher = (params) => coursesApi.listCoursesForAdmin(params);
    const { data, pagination, isLoading, error, params, setPage, setLimit, setFilter, refetch } = usePaginatedList(fetcher, {});
    const stats = useListStats(coursesApi.listCoursesForAdmin, ["pending_review", "published", "rejected"], { dateFrom: params.dateFrom, dateTo: params.dateTo });

    const publish = async (id) => {
        try {
            await coursesApi.publishCourse(id);
            refetch();
        } catch (err) {
            toast.error(apiErrorMessage(err));
        }
    };

    const submitReject = async (reason) => {
        if (!reason?.trim()) return;
        setRejecting(true);
        try {
            await coursesApi.rejectCourse(rejectTarget.id, reason.trim());
            setRejectTarget(null);
            refetch();
        } catch (err) {
            toast.error(apiErrorMessage(err));
        } finally {
            setRejecting(false);
        }
    };

    const changeStatus = async (course, status) => {
        try {
            if (status === "pending_review") await coursesApi.submitCourseForReview(course.id);
            else if (status === "published" && course.status === "pending_review") await coursesApi.publishCourse(course.id);
            else if (status === "published" && course.status === "archived") await coursesApi.restoreCourse(course.id);
            else if (status === "archived") await coursesApi.archiveCourse(course.id);
            else if (status === "rejected") {
                setRejectTarget(course);
                return;
            }
            refetch();
        } catch (err) {
            toast.error(apiErrorMessage(err));
        }
    };

    useEffect(() => {
        const timer = setTimeout(() => setFilter("search", search.trim() || undefined), 350);
        return () => clearTimeout(timer);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [search]);

    if (error) return <ErrorState message={error} onRetry={refetch} />;

    return (
        <div>
            <Breadcrumbs items={[{ label: "Dashboard", to: "/admin" }, { label: "Course review" }]} />
            <div className="mb-3">
                <h2 className="text-lg font-bold text-[#1f2b47]">All courses</h2>
                <p className="mt-0.5 text-xs text-[#6b7589]">Browse published courses and manage submissions waiting for review.</p>
            </div>

            {stats && (
                <div className="mb-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
                    <StatCard label="Total courses" value={stats.total} icon={<Icon name="book" />} color="blue" />
                    <StatCard label="Pending review" value={stats.pending_review} icon={<Icon name="clock" />} color="orange" />
                    <StatCard label="Published" value={stats.published} icon={<Icon name="checkCircle" />} color="green" />
                    <StatCard label="Needs changes" value={stats.rejected} icon={<Icon name="trash" />} color="purple" />
                </div>
            )}

            <div className="mb-4 flex flex-wrap items-center gap-2">
                <input
                    className="min-w-0 flex-1 rounded-full border border-[#e4e7ec] bg-white px-4 py-2 text-sm text-[#44546b] outline-none placeholder:text-[#a0aaa0] focus:border-[#F69133] sm:max-w-xs"
                    placeholder="Search by title..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    aria-label="Search courses"
                />
                <select
                    aria-label="Filter courses by status"
                    value={params.status || ""}
                    onChange={(event) => setFilter("status", event.target.value || undefined)}
                    className="rounded-full border border-[#e4e7ec] bg-white px-3 py-2 text-sm font-medium text-[#44546b] outline-none focus:border-[#F69133]"
                >
                    <option value="">All statuses</option>
                    <option value="draft">Draft</option>
                    <option value="pending_review">Pending review</option>
                    <option value="published">Published</option>
                    <option value="rejected">Needs changes</option>
                    <option value="archived">Archived</option>
                </select>
                <DateRangeFilter dateFrom={params.dateFrom} dateTo={params.dateTo} onChange={setFilter} />
                <button
                    onClick={() => setAddingCourse(true)}
                    className="rounded-full bg-[#F69133] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#e07f22]"
                >
                    + Add course
                </button>
            </div>

            {isLoading ? (
                <LoadingSpinner />
            ) : data.length === 0 ? (
                <EmptyState title="No courses found" subtitle="Try another status filter or check again later." />
            ) : (
                <div className="overflow-x-auto rounded-xl border border-[#e9ebf1] bg-white">
                    <table className="w-full min-w-[760px] text-left text-sm">
                        <thead>
                            <tr className="border-b border-[#f0f1f5] bg-[#fafbfc] text-xs font-semibold uppercase tracking-wide text-[#8a94a6]">
                                <th className="px-5 py-3">Course</th>
                                <th className="px-5 py-3">Category</th>
                                <th className="px-5 py-3">Instructor</th>
                                <th className="px-5 py-3">Status</th>
                                <th className="px-5 py-3 text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {data.map((course) => (
                                <tr key={course.id} className="border-b border-[#f0f1f5] last:border-0 hover:bg-[#fafbfc]">
                                    <td className="px-5 py-4 font-semibold text-[#2c3752]">{course.title}</td>
                                    <td className="px-5 py-4 text-[#6b7589]">{course.category_name}</td>
                                    <td className="px-5 py-4 text-[#6b7589]">{course.instructor_name}</td>
                                    <td className="px-5 py-4">
                                        <Pill tone={STATUS_TONE[course.status]}>{course.status?.replaceAll("_", " ")}</Pill>
                                    </td>
                                    <td className="px-5 py-4">
                                        <div className="flex flex-wrap items-center justify-end gap-2">
                                            <select
                                                aria-label={`Change status for ${course.title}`}
                                                value={course.status}
                                                onChange={(event) => changeStatus(course, event.target.value)}
                                                className="rounded-full border border-[#e4e7ec] bg-white px-3 py-2 text-sm font-semibold text-[#44546b] outline-none focus:border-[#F69133]"
                                            >
                                                <option value={course.status}>{course.status?.replaceAll("_", " ")}</option>
                                                {(NEXT_STATUSES[course.status] || []).map((status) => (
                                                    <option key={status} value={status}>
                                                        {status.replaceAll("_", " ")}
                                                    </option>
                                                ))}
                                            </select>
                                            <ActionMenu tone="admin">
                                                <ActionMenuItem onClick={() => navigate(`/admin/courses/${course.id}/students`)}>Students</ActionMenuItem>
                                                <ActionMenuItem onClick={() => setEditing(course)}>Edit</ActionMenuItem>
                                                {course.status === "pending_review" && <ActionMenuItem onClick={() => publish(course.id)}>Publish</ActionMenuItem>}
                                            </ActionMenu>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
            <Pagination pagination={pagination} onPageChange={setPage} onLimitChange={setLimit} />

            <Modal open={Boolean(editing)} onClose={() => setEditing(null)} title="Edit course">
                {editing && (
                    <CourseForm
                        tone="admin"
                        course={editing}
                        onCancel={() => setEditing(null)}
                        onSaved={() => {
                            setEditing(null);
                            refetch();
                        }}
                    />
                )}
            </Modal>

            <PromptDialog
                tone="admin"
                open={Boolean(rejectTarget)}
                onClose={() => setRejectTarget(null)}
                onSubmit={submitReject}
                busy={rejecting}
                required
                title={rejectTarget ? `Send back "${rejectTarget.title}"` : "Send back"}
                label="Reason for sending this course back for changes"
            />

            <Modal open={addingCourse} onClose={() => setAddingCourse(false)} title="Add course">
                <CourseForm
                    tone="admin"
                    onCancel={() => setAddingCourse(false)}
                    onSaved={() => {
                        setAddingCourse(false);
                        refetch();
                    }}
                />
            </Modal>
        </div>
    );
}
