import { useState } from "react";
import usePaginatedList from "../../hooks/usePaginatedList.js";
import useListStats from "../../hooks/useListStats.js";
import * as discussionsApi from "../../api/discussions.js";
import { apiErrorMessage } from "../../api/client.js";
import { useToast } from "../../context/ToastContext.jsx";
import { LoadingSpinner, ErrorState, EmptyState } from "../../components/Feedback.jsx";
import Pagination from "../../components/Pagination.jsx";
import Breadcrumbs from "../../components/Breadcrumbs.jsx";
import ConfirmDialog from "../../components/ConfirmDialog.jsx";
import StatCard from "../../components/StatCard.jsx";
import Icon from "../../components/Icon.jsx";

export default function AdminDiscussions() {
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
            <Breadcrumbs items={[{ label: "Dashboard", to: "/admin" }, { label: "Discussions" }]} />
            <div className="mb-4">
                <h2 className="text-lg font-bold text-[#1f2b47]">Discussions</h2>
                <p className="mt-0.5 text-xs text-[#6b7589]">Moderate Q&amp;A posted across every course.</p>
            </div>

            {stats && (
                <div className="mb-4 grid grid-cols-3 gap-3 sm:max-w-lg">
                    <StatCard label="Total questions" value={stats.total} icon={<Icon name="chatBubble" />} color="blue" />
                    <StatCard label="Answered" value={stats["true"]} icon={<Icon name="checkCircle" />} color="green" />
                    <StatCard label="Unanswered" value={stats["false"]} icon={<Icon name="clock" />} color="orange" />
                </div>
            )}

            {data.length === 0 ? (
                <EmptyState title="No questions yet" />
            ) : (
                <div className="overflow-hidden rounded-xl border border-[#e9ebf1] bg-white">
                    {data.map((q) => (
                        <div key={q.id} className="border-b border-[#f0f1f5] p-4 last:border-0">
                            <div className="flex items-start justify-between gap-3">
                                <div className="min-w-0">
                                    <p className="truncate text-sm font-semibold text-[#2c3752]">{q.author_name}</p>
                                    <p className="text-xs text-[#8a94a6]">
                                        {q.course_title} · {q.lesson_title}
                                    </p>
                                    <p className="mt-1.5 text-sm text-[#44546b]">{q.body}</p>
                                    <p className="mt-1 text-xs text-[#8a94a6]">
                                        {q.answer_count} answer{q.answer_count === 1 ? "" : "s"} · {new Date(q.created_at).toLocaleDateString()}
                                    </p>
                                </div>
                                <button onClick={() => setDeleteTarget(q)} className="shrink-0 text-xs font-semibold text-rose-600 hover:underline">
                                    Delete
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            )}
            <div className="mt-3">
                <Pagination pagination={pagination} onPageChange={setPage} onLimitChange={setLimit} />
            </div>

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
