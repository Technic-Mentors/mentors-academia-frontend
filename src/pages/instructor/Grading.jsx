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
import Pagination from "../../components/Pagination.jsx";

export default function Grading() {
    const { taskId } = useParams();
    const fetcher = (params) => tasksApi.listSubmissions(taskId, params);
    const { data, pagination, isLoading, error, setPage, setLimit, refetch } = usePaginatedList(fetcher, {}, [taskId]);

    if (isLoading) return <LoadingSpinner />;
    if (error) return <ErrorState message={error} onRetry={refetch} />;

    return (
        <div className="max-w-2xl">
            <h2 className="mb-4 text-lg font-semibold text-[#26392e]">Submissions</h2>
            {data.length === 0 ? (
                <EmptyState title="No submissions yet" />
            ) : (
                <div className="space-y-3">
                    {data.map((submission) => (
                        <SubmissionRow key={submission.id} submission={submission} taskId={taskId} onGraded={refetch} />
                    ))}
                </div>
            )}
            <Pagination pagination={pagination} onPageChange={setPage} onLimitChange={setLimit} />
        </div>
    );
}

function SubmissionRow({ submission, taskId, onGraded }) {
    const toast = useToast();
    const [marks, setMarks] = useState(submission.obtained_marks ?? "");
    const [saving, setSaving] = useState(false);
    const [peerModalOpen, setPeerModalOpen] = useState(false);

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

    return (
        <div className="rounded-2xl border border-[#e7ece5] bg-white p-4 sm:p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="font-semibold text-[#344638]">{submission.student_name}</p>
                <span className={`rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide ${graded ? "bg-[#eaf2e8] text-[#507456]" : "bg-amber-50 text-amber-700"}`}>
                    {graded ? "Graded" : "Not graded"}
                </span>
            </div>
            <p className="mt-2 whitespace-pre-wrap text-sm text-[#60705f]">{submission.description}</p>
            {submission.attachment_url && (
                <a href={submission.attachment_url} target="_blank" rel="noreferrer" className="mt-1 inline-block text-sm font-medium text-[#52765b] hover:underline">
                    View attachment
                </a>
            )}
            {hasPeerReviews && (
                <button
                    onClick={() => setPeerModalOpen(true)}
                    className="mt-2 block text-xs font-semibold text-[#6c7f6e] hover:underline"
                >
                    Peer reviews: {submission.peer_reviews_submitted}/{submission.peer_reviews_assigned} submitted
                    {submission.peer_avg_score != null ? ` · avg ${Number(submission.peer_avg_score).toFixed(1)}` : ""}
                </button>
            )}
            <div className="mt-3 flex items-center gap-2">
                <input
                    type="number"
                    min="0"
                    className="w-24 rounded-xl border border-[#dfe7de] px-3 py-2 text-sm"
                    value={marks}
                    onChange={(e) => setMarks(e.target.value)}
                    aria-label={`Marks for ${submission.student_name}`}
                />
                <Button onClick={grade} disabled={saving || marks === ""}>
                    {saving ? "Saving..." : "Save grade"}
                </Button>
            </div>

            <PeerReviewsModal open={peerModalOpen} onClose={() => setPeerModalOpen(false)} submissionId={submission.id} />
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
        <Modal open={open} onClose={onClose} title="Peer reviews" maxWidth="max-w-lg">
            {!reviews ? (
                <p className="text-sm text-[#8a948b]">Loading...</p>
            ) : reviews.length === 0 ? (
                <p className="text-sm text-[#8a948b]">No peer reviews yet.</p>
            ) : (
                <ul className="space-y-3">
                    {reviews.map((review, i) => (
                        <li key={review.id} className="rounded-xl bg-[#f8faf7] p-3">
                            <p className="text-xs font-semibold text-[#344638]">
                                Reviewer {i + 1} ({review.reviewer_name})
                            </p>
                            {review.submitted_at ? (
                                <>
                                    <p className="mt-1 text-sm font-semibold text-[#52765b]">Score: {review.score}</p>
                                    {review.feedback && <p className="mt-1 text-sm text-[#60705f]">{review.feedback}</p>}
                                </>
                            ) : (
                                <p className="mt-1 text-xs text-amber-700">Not submitted yet</p>
                            )}
                        </li>
                    ))}
                </ul>
            )}
        </Modal>
    );
}
