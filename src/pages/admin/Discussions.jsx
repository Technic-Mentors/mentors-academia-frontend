import { useState } from "react";
import usePaginatedList from "../../hooks/usePaginatedList.js";
import useListStats from "../../hooks/useListStats.js";
import * as discussionsApi from "../../api/discussions.js";
import { apiErrorMessage } from "../../api/client.js";
import { useToast } from "../../context/ToastContext.jsx";
import { LoadingSpinner, ErrorState, EmptyState } from "../../components/Feedback.jsx";
import AdminPagination from "../../components/admin/AdminPagination.jsx";
import ConfirmDialog from "../../components/ConfirmDialog.jsx";
import AdminStatCard from "../../components/admin/AdminStatCard.jsx";
import Icon from "../../components/Icon.jsx";
import { useAdminPageHeader } from "../../layouts/AdminPageHeaderContext.jsx";

export default function AdminDiscussions() {
    useAdminPageHeader({
        title: "Discussions",
        description: "Moderate Q&A posted across every course.",
        breadcrumb: [{ label: "Dashboard", to: "/admin" }, { label: "Discussions" }]
    });
    const toast = useToast();
    const { data, pagination, isLoading, error, setPage, setLimit, refetch } = usePaginatedList(discussionsApi.listAllQuestions, {});
    const stats = useListStats(discussionsApi.listAllQuestions, [true, false], {}, "answered");
    const [deleteTarget, setDeleteTarget] = useState(null);
    const [deleting, setDeleting] = useState(false);

    const confirmDelete = async () => {
        setDeleting(true);
        try {
            await discussionsApi.deleteQuestion(deleteTarget.id);
            setDeleteTarget(null);
            refetch();
        } catch (err) {
            toast.error(apiErrorMessage(err));
        } finally {
            setDeleting(false);
        }
    };

    if (isLoading) return <LoadingSpinner />;
    if (error) return <ErrorState message={error} onRetry={refetch} />;

    return (
        <div>
            {stats && (
                <div className="mb-3 grid grid-cols-3 gap-2 sm:max-w-lg">
                    <AdminStatCard label="Total questions" value={stats.total} icon={<Icon name="chatBubble" />} color="blue" />
                    <AdminStatCard label="Answered" value={stats["true"]} icon={<Icon name="checkCircle" />} color="green" />
                    <AdminStatCard label="Unanswered" value={stats["false"]} icon={<Icon name="clock" />} color="orange" />
                </div>
            )}

            {data.length === 0 ? (
                <EmptyState title="No questions yet" />
            ) : (
                <div className="overflow-hidden rounded-lg border border-[#e3e6ee] bg-white">
                    {/* Table on sm+ screens */}
                    <table className="hidden w-full text-left sm:table">
                        <thead>
                            <tr>
                                <th>Author</th>
                                <th>Course / Lesson</th>
                                <th>Question</th>
                                <th>Answers</th>
                                <th>Date</th>
                                <th className="text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {data.map((q) => (
                                <tr key={q.id}>
                                    <td className="truncate font-semibold text-[#1f2a47]">{q.author_name}</td>
                                    <td className="max-w-[180px] truncate text-[#5b6478]">
                                        {q.course_title} · {q.lesson_title}
                                    </td>
                                    <td className="max-w-[280px] truncate text-[#1f2a47]" title={q.body}>
                                        {q.body}
                                    </td>
                                    <td className="whitespace-nowrap text-[#5b6478]">{q.answer_count}</td>
                                    <td className="whitespace-nowrap text-[#5b6478]">{new Date(q.created_at).toLocaleDateString()}</td>
                                    <td className="text-right">
                                        <button onClick={() => setDeleteTarget(q)} className="shrink-0 text-[11px] font-semibold text-rose-600 hover:underline">
                                            Delete
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>

                    {/* Stacked cards on mobile */}
                    <div className="divide-y divide-[#f0f1f5] sm:hidden">
                        {data.map((q) => (
                            <div key={q.id} className="p-3">
                                <div className="flex items-start justify-between gap-3">
                                    <div className="min-w-0">
                                        <p className="truncate text-[12.5px] font-semibold text-[#1f2a47]">{q.author_name}</p>
                                        <p className="text-[11px] text-[#5b6478]">
                                            {q.course_title} · {q.lesson_title}
                                        </p>
                                        <p className="mt-1 text-[12.5px] text-[#1f2a47]">{q.body}</p>
                                        <p className="mt-1 text-[11px] text-[#5b6478]">
                                            {q.answer_count} answer{q.answer_count === 1 ? "" : "s"} · {new Date(q.created_at).toLocaleDateString()}
                                        </p>
                                    </div>
                                    <button onClick={() => setDeleteTarget(q)} className="shrink-0 text-[11px] font-semibold text-rose-600 hover:underline">
                                        Delete
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>

                    <AdminPagination pagination={pagination} onPageChange={setPage} onLimitChange={setLimit} />
                </div>
            )}

            <ConfirmDialog
                tone="admin"
                open={Boolean(deleteTarget)}
                onClose={() => setDeleteTarget(null)}
                onConfirm={confirmDelete}
                busy={deleting}
                title="Delete this question?"
                description="The question and all its answers will be permanently deleted."
                confirmLabel="Delete"
            />
        </div>
    );
}
