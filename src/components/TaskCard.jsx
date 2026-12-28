import { useState } from "react";
import * as tasksApi from "../api/tasks.js";
import { apiErrorMessage } from "../api/client.js";
import Button from "./Button.jsx";

/**
 * A single task's full detail - description, due date, marks, the student's
 * own submission/grade if any, and (when not yet submitted) the submission
 * form itself. Shared between the course player's Tasks tab and the Calendar
 * page's task-detail view, so both always show exactly the same information.
 */
export default function TaskCard({ task, onSubmitted }) {
    const [description, setDescription] = useState("");
    const [attachment, setAttachment] = useState(null);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState("");
    const [criterionScores, setCriterionScores] = useState(null);
    const [showBreakdown, setShowBreakdown] = useState(false);

    const submission = task.mySubmission;
    const graded = submission && submission.obtained_marks !== null && submission.obtained_marks !== undefined;

    const toggleBreakdown = () => {
        if (!showBreakdown && criterionScores === null) {
            tasksApi.getCriterionScores(task.id).then(setCriterionScores).catch(() => setCriterionScores([]));
        }
        setShowBreakdown((v) => !v);
    };

    const submit = async (e) => {
        e.preventDefault();
        if (!description.trim()) return;
        setSubmitting(true);
        setError("");
        try {
            await tasksApi.submitTask(task.id, { description: description.trim(), attachment });
            onSubmitted();
        } catch (err) {
            setError(apiErrorMessage(err));
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="rounded-2xl border border-[#e7ece5] bg-white p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="font-semibold text-[#344638]">{task.title}</h3>
                <div className="flex items-center gap-2">
                    {task.is_peer_reviewed ? (
                        <span className="rounded-full bg-[#eef1ec] px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-[#6c7f6e]">Peer reviewed</span>
                    ) : null}
                    {submission && (
                        <span className={`rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide ${graded ? "bg-[#eaf2e8] text-[#507456]" : "bg-amber-50 text-amber-700"}`}>
                            {graded ? `Graded: ${submission.obtained_marks}${task.total_marks ? `/${task.total_marks}` : ""}` : "Submitted"}
                        </span>
                    )}
                </div>
            </div>
            {task.description && <p className="mt-2 text-sm leading-6 text-[#62706b]">{task.description}</p>}
            {graded && (
                <div className="mt-2">
                    <button onClick={toggleBreakdown} className="text-xs font-semibold text-[#52765b] hover:underline">
                        {showBreakdown ? "Hide breakdown" : "View grading breakdown"}
                    </button>
                    {showBreakdown && (
                        criterionScores === null ? (
                            <p className="mt-2 text-xs text-[#8a948b]">Loading...</p>
                        ) : criterionScores.length === 0 ? (
                            <p className="mt-2 text-xs text-[#8a948b]">No criteria breakdown for this grade.</p>
                        ) : (
                            <div className="mt-2 space-y-1.5 rounded-xl bg-[#f8faf7] p-3">
                                {criterionScores.map((c) => (
                                    <div key={c.id} className="flex items-center justify-between text-xs">
                                        <span className="text-[#344638]">{c.label}</span>
                                        <span className="font-semibold text-[#52765b]">
                                            {c.score}/{c.max_marks}
                                        </span>
                                    </div>
                                ))}
                            </div>
                        )
                    )}
                </div>
            )}
            <div className="mt-2 flex flex-wrap gap-3 text-xs text-[#8a948b]">
                {task.total_marks && <span>Total marks: {task.total_marks}</span>}
                {task.due_date && <span>Due: {new Date(task.due_date).toLocaleDateString()}</span>}
            </div>
            {task.attachment_url && (
                <a href={task.attachment_url} target="_blank" rel="noreferrer" className="mt-2 inline-block text-xs font-semibold text-[#52765b] hover:underline">
                    View task attachment
                </a>
            )}

            {submission ? (
                <div className="mt-4 rounded-xl bg-[#f8faf7] p-3">
                    <p className="text-xs font-semibold text-[#344638]">Your submission</p>
                    <p className="mt-1 whitespace-pre-wrap text-sm text-[#60705f]">{submission.description}</p>
                    {submission.attachment_url && (
                        <a href={submission.attachment_url} target="_blank" rel="noreferrer" className="mt-1 inline-block text-xs font-medium text-[#52765b] hover:underline">
                            View your attachment
                        </a>
                    )}
                </div>
            ) : (
                <form onSubmit={submit} className="mt-4 space-y-2">
                    {error && <p className="text-xs font-medium text-rose-600">{error}</p>}
                    <textarea
                        className="w-full rounded-xl border border-[#dbe3da] px-3 py-2 text-sm"
                        rows={3}
                        placeholder="Write your submission..."
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                    />
                    <input type="file" onChange={(e) => setAttachment(e.target.files?.[0] || null)} className="text-xs" />
                    <Button tone="student" type="submit" disabled={submitting || !description.trim()} className="px-4 py-1.5 text-xs">
                        {submitting ? "Submitting..." : "Submit"}
                    </Button>
                </form>
            )}
        </div>
    );
}
