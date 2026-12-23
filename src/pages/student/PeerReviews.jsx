import { useState } from "react";
import usePaginatedList from "../../hooks/usePaginatedList.js";
import * as peerReviewsApi from "../../api/peerReviews.js";
import { apiErrorMessage } from "../../api/client.js";
import { LoadingSpinner, ErrorState, EmptyState } from "../../components/Feedback.jsx";
import Pagination from "../../components/Pagination.jsx";
import Breadcrumbs from "../../components/Breadcrumbs.jsx";
import { courseGradient } from "../../utils/courseThumbnail.js";

export default function PeerReviews() {
    const [status, setStatus] = useState("pending");
    const fetcher = (params) => peerReviewsApi.listAssignedToMe({ ...params, status });
    const { data, pagination, isLoading, error, setPage, setLimit, setFilter, refetch } = usePaginatedList(fetcher, {}, [status]);

    if (isLoading) return <LoadingSpinner />;
    if (error) return <ErrorState message={error} onRetry={refetch} />;

    return (
        <div>
            <Breadcrumbs items={[{ label: "Dashboard", to: "/student" }, { label: "Peer reviews" }]} />
            <div className="mb-5">
                <h2 className="text-2xl font-semibold tracking-tight text-[#344638]">Peer reviews</h2>
                <p className="mt-1 text-sm text-[#6b7589]">
                    Classmates' submissions assigned to you to review. Reviews are anonymous - you won't see who
                    submitted it, and they won't see who reviewed it.
                </p>
            </div>

            <div className="mb-4 inline-flex gap-1 rounded-full border border-[#e7ece5] bg-[#f5f7f3] p-1">
                {[{ key: "pending", label: "To Review" }, { key: "submitted", label: "Reviewed" }].map((tab) => (
                    <button
                        key={tab.key}
                        onClick={() => setStatus(tab.key)}
                        className={`rounded-full px-4 py-1.5 text-sm font-semibold transition ${
                            status === tab.key ? "bg-white text-[#344638] shadow-sm" : "text-[#8a948b] hover:text-[#52765b]"
                        }`}
                    >
                        {tab.label}
                        {status === tab.key && pagination ? ` (${pagination.totalRecords})` : ""}
                    </button>
                ))}
            </div>

            {data.length === 0 ? (
                <EmptyState title={status === "pending" ? "Nothing to review right now" : "No reviews submitted yet"} />
            ) : (
                <div className="space-y-3">
                    {data.map((review) => (
                        <ReviewCard key={review.id} review={review} readOnly={status === "submitted"} onSubmitted={refetch} />
                    ))}
                </div>
            )}
            <Pagination pagination={pagination} onPageChange={setPage} onLimitChange={setLimit} />
        </div>
    );
}

function ReviewCard({ review, readOnly, onSubmitted }) {
    const [score, setScore] = useState(review.score ?? "");
    const [feedback, setFeedback] = useState(review.feedback || "");
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState("");

    const submit = async () => {
        setSubmitting(true);
        setError("");
        try {
            await peerReviewsApi.submitPeerReview(review.id, { score: Number(score), feedback: feedback.trim() });
            onSubmitted();
        } catch (err) {
            setError(apiErrorMessage(err));
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="rounded-2xl border border-[#e7ece5] bg-white p-5">
            <div className="flex flex-wrap items-start gap-3">
                <span className={`grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-gradient-to-br text-sm text-white ${courseGradient(review.id)}`}>
                    📄
                </span>
                <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                        <p className="font-semibold text-[#344638]">{review.task_title}</p>
                        <span className="text-xs text-[#8a948b]">{review.course_title}</span>
                    </div>
                    <p className="mt-0.5 text-xs text-[#8a948b]">
                        Submitted by: Anonymous Student
                        {review.due_date && ` · Due: ${new Date(review.due_date).toLocaleDateString()}`}
                    </p>
                    {review.total_marks && <p className="mt-1 text-xs text-[#8a948b]">Total marks: {review.total_marks}</p>}
                    <div className="mt-1.5 flex gap-0.5 text-base text-[#d9bf6e]" aria-hidden="true">
                        {(() => {
                            const filled = readOnly && review.score ? Math.round((review.score / (review.total_marks || review.score)) * 5) : 0;
                            return Array.from({ length: 5 }, (_, i) => (i < filled ? "★" : "☆")).join("");
                        })()}
                    </div>
                </div>
            </div>
            <div className="mt-3 rounded-xl bg-[#f8faf7] p-3">
                <p className="text-xs font-semibold text-[#344638]">Submission</p>
                <p className="mt-1 whitespace-pre-wrap text-sm text-[#60705f]">{review.submission_description}</p>
                {review.submission_attachment_url && (
                    <a href={review.submission_attachment_url} target="_blank" rel="noreferrer" className="mt-1 inline-block text-xs font-medium text-[#52765b] hover:underline">
                        View attachment
                    </a>
                )}
            </div>

            {readOnly ? (
                <div className="mt-3 text-sm text-[#4a564c]">
                    <p className="font-semibold text-[#344638]">Your review: {review.score}{review.total_marks ? `/${review.total_marks}` : ""}</p>
                    {review.feedback && <p className="mt-1 text-[#60705f]">{review.feedback}</p>}
                </div>
            ) : (
                <div className="mt-3 space-y-2">
                    {error && <p className="text-xs font-medium text-rose-600">{error}</p>}
                    <input
                        type="number"
                        min="0"
                        max={review.total_marks || undefined}
                        placeholder="Score"
                        className="w-28 rounded-xl border border-[#dfe7de] px-3 py-2 text-sm"
                        value={score}
                        onChange={(e) => setScore(e.target.value)}
                    />
                    <textarea
                        className="w-full rounded-xl border border-[#dbe3da] px-3 py-2 text-sm"
                        rows={2}
                        placeholder="Feedback for the author (optional)"
                        value={feedback}
                        onChange={(e) => setFeedback(e.target.value)}
                    />
                    <button
                        onClick={submit}
                        disabled={submitting || score === ""}
                        className="rounded-full bg-[#2541a8] px-4 py-1.5 text-xs font-semibold text-white transition hover:bg-[#1c3488] disabled:opacity-50"
                    >
                        {submitting ? "Submitting..." : "Review"}
                    </button>
                </div>
            )}
        </div>
    );
}
