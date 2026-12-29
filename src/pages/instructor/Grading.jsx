import { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import usePaginatedList from "../../hooks/usePaginatedList.js";
import * as tasksApi from "../../api/tasks.js";
import * as peerReviewsApi from "../../api/peerReviews.js";
import { apiErrorMessage } from "../../api/client.js";
import { useToast } from "../../context/ToastContext.jsx";
import { LoadingSpinner, ErrorState, EmptyState } from "../../components/Feedback.jsx";
import Button from "../../components/Button.jsx";
import Modal from "../../components/Modal.jsx";
import InstructorPagination from "../../components/instructor/InstructorPagination.jsx";
import { useInstructorPageHeader } from "../../layouts/InstructorPageHeaderContext.jsx";

export default function Grading() {
    const { taskId } = useParams();
    const fetcher = (params) => tasksApi.listSubmissions(taskId, params);
    const { data, pagination, isLoading, error, setPage, setLimit, refetch } = usePaginatedList(fetcher, {}, [taskId]);
    const [reviewSubmissionId, setReviewSubmissionId] = useState(null);
    const [rubricTarget, setRubricTarget] = useState(null);
    useInstructorPageHeader({ title: "Task submissions", description: "Grade submissions and review peer feedback." });

    if (isLoading) return <LoadingSpinner />;
    if (error) return <ErrorState message={error} onRetry={refetch} />;

    return (
        <div className="max-w-3xl">
            {data.length === 0 ? (
                <EmptyState title="No submissions yet" />
            ) : (
                <div className="overflow-hidden rounded-2xl border border-[#e7ece5] bg-white">
                    {/* Table on sm+ screens */}
                    <table className="hidden w-full text-left text-sm sm:table">
                        <thead>
                            <tr className="border-b border-[#f0f2ef] bg-[#fafbf8] text-xs font-semibold uppercase tracking-wide text-[#8a948b]">
                                <th className="px-5 py-3">Student</th>
                                <th className="px-5 py-3">Submission</th>
                                <th className="px-5 py-3">Score</th>
                                <th className="px-5 py-3 text-right">Peer reviews</th>
                            </tr>
                        </thead>
                        <tbody>
                            {data.map((submission) => (
                                <SubmissionRow
                                    key={submission.id}
                                    submission={submission}
                                    taskId={taskId}
                                    onGraded={refetch}
                                    onViewReviews={() => setReviewSubmissionId(submission.id)}
                                    onOpenRubric={() => setRubricTarget(submission)}
                                    layout="row"
                                />
                            ))}
                        </tbody>
                    </table>

                    {/* Stacked cards on mobile */}
                    <div className="divide-y divide-[#f0f2ef] sm:hidden">
                        {data.map((submission) => (
                            <SubmissionRow
                                key={submission.id}
                                submission={submission}
                                taskId={taskId}
                                onGraded={refetch}
                                onViewReviews={() => setReviewSubmissionId(submission.id)}
                                onOpenRubric={() => setRubricTarget(submission)}
                                layout="card"
                            />
                        ))}
                    </div>

                    <InstructorPagination pagination={pagination} onPageChange={setPage} onLimitChange={setLimit} />
                </div>
            )}

            <PeerReviewsModal
                open={Boolean(reviewSubmissionId)}
                onClose={() => setReviewSubmissionId(null)}
                submissionId={reviewSubmissionId}
            />

            <RubricGradeModal
                taskId={taskId}
                submission={rubricTarget}
                onClose={() => setRubricTarget(null)}
                onGraded={() => {
                    setRubricTarget(null);
                    refetch();
                }}
            />
        </div>
    );
}

function SubmissionRow({ submission, taskId, onGraded, onViewReviews, onOpenRubric, layout }) {
    const toast = useToast();
    const [marks, setMarks] = useState(submission.obtained_marks ?? "");
    const [saving, setSaving] = useState(false);

    const graded = submission.obtained_marks !== null && submission.obtained_marks !== undefined;
    const hasPeerReviews = submission.peer_reviews_assigned > 0;

    const grade = async () => {
        setSaving(true);
        try {
            await tasksApi.gradeSubmission(taskId, submission.id, Number(marks));
            onGraded();
        } catch (err) {
            toast.error(apiErrorMessage(err));
        } finally {
            setSaving(false);
        }
    };

    const submissionCell = (
        <div className="min-w-0">
            {submission.attachment_url ? (
                <a href={submission.attachment_url} target="_blank" rel="noreferrer" className="font-medium text-[#52765b] hover:underline">
                    View attachment
                </a>
            ) : (
                <p className="truncate text-[#60705f]">{submission.description || "—"}</p>
            )}
        </div>
    );

    const scoreCell = (
        <div className="flex items-center gap-2">
            <input
                type="number"
                min="0"
                className="w-20 rounded-xl border border-[#dfe7de] px-3 py-1.5 text-sm"
                value={marks}
                onChange={(e) => setMarks(e.target.value)}
                aria-label={`Marks for ${submission.student_name}`}
            />
            <Button tone="instructor" onClick={grade} disabled={saving || marks === ""} className="px-3 py-1.5 text-xs">
                {saving ? "Saving..." : "Save"}
            </Button>
            <button onClick={onOpenRubric} className="shrink-0 text-xs font-semibold text-[#52765b] hover:underline">
                Rubric
            </button>
            <span
                className={`rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide ${
                    graded ? "bg-[#eaf2e8] text-[#507456]" : "bg-amber-50 text-amber-700"
                }`}
            >
                {graded ? "Graded" : "Not graded"}
            </span>
        </div>
    );

    const peerCell = hasPeerReviews ? (
        <button onClick={onViewReviews} className="text-xs font-semibold text-[#6c7f6e] hover:underline">
            View reviews ({submission.peer_reviews_submitted}/{submission.peer_reviews_assigned})
            {submission.peer_avg_score != null ? ` · avg ${Number(submission.peer_avg_score).toFixed(1)}` : ""}
        </button>
    ) : (
        <span className="text-xs text-[#8a948b]">—</span>
    );

    if (layout === "row") {
        return (
            <tr className="border-b border-[#f0f2ef] last:border-0 hover:bg-[#fafbf8]">
                <td className="px-5 py-4 font-semibold text-[#344638]">{submission.student_name}</td>
                <td className="max-w-[220px] px-5 py-4 text-sm">{submissionCell}</td>
                <td className="px-5 py-4">{scoreCell}</td>
                <td className="px-5 py-4 text-right">{peerCell}</td>
            </tr>
        );
    }

    return (
        <div className="p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="font-semibold text-[#344638]">{submission.student_name}</p>
            </div>
            <div className="mt-2 text-sm">{submissionCell}</div>
            <div className="mt-3">{scoreCell}</div>
            <div className="mt-2">{peerCell}</div>
        </div>
    );
}

function PeerReviewsModal({ open, onClose, submissionId }) {
    const [reviews, setReviews] = useState(null);

    useEffect(() => {
        if (!open) return;
        setReviews(null);
        peerReviewsApi.listReviewsForSubmission(submissionId).then(setReviews).catch(() => setReviews([]));
    }, [open, submissionId]);

    return (
        <Modal open={open} onClose={onClose} title="Peer Reviews" maxWidth="max-w-lg" tone="instructor">
            {!reviews ? (
                <p className="text-sm text-[#8a948b]">Loading...</p>
            ) : reviews.length === 0 ? (
                <p className="text-sm text-[#8a948b]">No peer reviews yet.</p>
            ) : (
                <ul className="space-y-2.5">
                    {reviews.map((review, i) => (
                        <li key={review.id} className="flex items-center justify-between gap-3 rounded-xl bg-[#f8faf7] p-3">
                            <p className="min-w-0 truncate text-sm font-semibold text-[#344638]">
                                {review.reviewer_name || `Reviewer ${i + 1}`}
                            </p>
                            {review.submitted_at ? (
                                <div className="flex shrink-0 items-center gap-3">
                                    <span className="text-sm font-semibold text-[#52765b]">Score: {review.score}</span>
                                    {review.feedback && <span className="max-w-[160px] truncate text-xs text-[#60705f]">{review.feedback}</span>}
                                </div>
                            ) : (
                                <span className="shrink-0 text-xs text-amber-700">Not submitted yet</span>
                            )}
                        </li>
                    ))}
                </ul>
            )}
            <div className="mt-5 flex justify-end">
                <Button tone="instructor" type="button" variant="secondary" onClick={onClose}>
                    Close
                </Button>
            </div>
        </Modal>
    );
}

function RubricGradeModal({ taskId, submission, onClose, onGraded }) {
    const toast = useToast();
    const open = Boolean(submission);
    const [criteria, setCriteria] = useState(null);
    const [scores, setScores] = useState({});
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        if (!submission) return;
        tasksApi.getRubric(taskId).then(setCriteria).catch(() => setCriteria([]));
    }, [submission, taskId]);

    const total = Object.values(scores).reduce((sum, s) => sum + (Number(s) || 0), 0);

    const save = async () => {
        setSaving(true);
        try {
            const criterionScores = criteria.map((c) => ({ criterionId: c.id, score: Number(scores[c.id]) || 0 }));
            await tasksApi.gradeSubmission(taskId, submission.id, total, criterionScores);
            toast.success("Graded with rubric");
            onGraded();
        } catch (err) {
            toast.error(apiErrorMessage(err));
        } finally {
            setSaving(false);
        }
    };

    return (
        <Modal open={open} onClose={onClose} title={submission ? `Rubric grading - ${submission.student_name}` : "Rubric grading"} maxWidth="max-w-md" tone="instructor">
            {!criteria ? (
                <p className="text-sm text-[#8a948b]">Loading...</p>
            ) : criteria.length === 0 ? (
                <p className="text-sm text-[#8a948b]">No rubric set up for this task yet - add one from the Tasks list first.</p>
            ) : (
                <>
                    <div className="space-y-3">
                        {criteria.map((c) => (
                            <div key={c.id} className="flex items-center justify-between gap-3">
                                <span className="text-sm text-[#344638]">
                                    {c.label} <span className="text-xs text-[#8a948b]">(max {c.max_marks})</span>
                                </span>
                                <input
                                    type="number"
                                    min="0"
                                    max={c.max_marks}
                                    className="w-20 rounded-xl border border-[#dfe7de] px-3 py-1.5 text-sm"
                                    value={scores[c.id] ?? ""}
                                    onChange={(e) => setScores((s) => ({ ...s, [c.id]: e.target.value }))}
                                />
                            </div>
                        ))}
                    </div>
                    <div className="mt-4 flex items-center justify-between border-t border-[#f0f2ef] pt-3">
                        <span className="text-sm font-semibold text-[#344638]">Total: {total}</span>
                        <Button tone="instructor" onClick={save} disabled={saving}>
                            {saving ? "Saving..." : "Save grade"}
                        </Button>
                    </div>
                </>
            )}
        </Modal>
    );
}
