import { useEffect, useState } from "react";
import { useParams, useOutletContext, Link } from "react-router-dom";
import usePaginatedList from "../../hooks/usePaginatedList.js";
import * as tasksApi from "../../api/tasks.js";
import { apiErrorMessage } from "../../api/client.js";
import { useToast } from "../../context/ToastContext.jsx";
import { LoadingSpinner, ErrorState, EmptyState } from "../../components/Feedback.jsx";
import Button from "../../components/Button.jsx";
import Modal from "../../components/Modal.jsx";
import ConfirmDialog from "../../components/ConfirmDialog.jsx";
import InstructorPagination from "../../components/instructor/InstructorPagination.jsx";
import FormField, { instructorInputClass as inputClass } from "../../components/FormField.jsx";
import ActionMenu, { ActionMenuItem } from "../../components/ActionMenu.jsx";

export default function InstructorTasks() {
    const toast = useToast();
    const routeParams = useParams();
    const outlet = useOutletContext();
    const courseId = outlet?.course?.id ?? routeParams.courseId;
    const fetcher = (params) => tasksApi.listCourseTasks(courseId, params);
    const { data, pagination, isLoading, error, setPage, setLimit, refetch } = usePaginatedList(fetcher, {}, [courseId]);

    const [taskModal, setTaskModal] = useState(null); // { mode: "add" } | { mode: "edit", task }
    const [deleteTarget, setDeleteTarget] = useState(null);
    const [deleting, setDeleting] = useState(false);
    const [rubricTarget, setRubricTarget] = useState(null);

    const confirmDelete = async () => {
        setDeleting(true);
        try {
            await tasksApi.deleteTask(deleteTarget.id);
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
        <div className="max-w-2xl">
            <div className="mb-5 flex items-center justify-between">
                <h2 className="text-base font-semibold text-[#26392e]">Tasks</h2>
                <Button tone="instructor" onClick={() => setTaskModal({ mode: "add" })}>+ Assign task</Button>
            </div>

            {data.length === 0 ? (
                <EmptyState title="No tasks assigned yet" />
            ) : (
                <div className="mb-2 overflow-hidden rounded-2xl border border-[#e7ece5] bg-white">
                    {/* Table on sm+ screens */}
                    <table className="hidden w-full text-left text-sm sm:table">
                        <thead>
                            <tr className="border-b border-[#f0f2ef] bg-[#fafbf8] text-xs font-semibold uppercase tracking-wide text-[#8a948b]">
                                <th className="px-5 py-3">Title</th>
                                <th className="px-5 py-3">Due Date</th>
                                <th className="px-5 py-3">Max Score</th>
                                <th className="px-5 py-3 text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {data.map((task) => (
                                <tr key={task.id} className="border-b border-[#f0f2ef] last:border-0 hover:bg-[#fafbf8]">
                                    <td className="px-5 py-4">
                                        <Link to={`/instructor/tasks/${task.id}/submissions`} className="font-semibold text-[#344638] hover:underline">
                                            {task.title}
                                        </Link>
                                        {task.is_peer_reviewed ? (
                                            <span className="ml-2 rounded-full bg-[#eef1ec] px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-[#6c7f6e]">
                                                Peer reviewed
                                            </span>
                                        ) : null}
                                    </td>
                                    <td className="px-5 py-4 text-[#6b7589]">{task.due_date ? new Date(task.due_date).toLocaleDateString() : "—"}</td>
                                    <td className="px-5 py-4 text-[#6b7589]">{task.total_marks || "—"}</td>
                                    <td className="px-5 py-4 text-right">
                                        <ActionMenu>
                                            <ActionMenuItem onClick={() => setTaskModal({ mode: "edit", task })}>Edit</ActionMenuItem>
                                            <ActionMenuItem onClick={() => setRubricTarget(task)}>Rubric</ActionMenuItem>
                                            <ActionMenuItem danger onClick={() => setDeleteTarget(task)}>
                                                Delete
                                            </ActionMenuItem>
                                        </ActionMenu>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>

                    {/* Stacked cards on mobile */}
                    <div className="divide-y divide-[#f0f2ef] sm:hidden">
                        {data.map((task) => (
                            <div key={task.id} className="flex items-center justify-between gap-3 p-4">
                                <Link to={`/instructor/tasks/${task.id}/submissions`} className="min-w-0 flex-1">
                                    <p className="truncate text-sm font-semibold text-[#344638]">
                                        {task.title}
                                        {task.is_peer_reviewed ? (
                                            <span className="ml-2 rounded-full bg-[#eef1ec] px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-[#6c7f6e]">Peer reviewed</span>
                                        ) : null}
                                    </p>
                                    <p className="mt-1 text-xs text-[#8a948b]">
                                        {task.total_marks ? `${task.total_marks} marks` : "No marks set"}
                                        {task.due_date ? ` · due ${new Date(task.due_date).toLocaleDateString()}` : ""}
                                    </p>
                                </Link>
                                <ActionMenu>
                                    <ActionMenuItem onClick={() => setTaskModal({ mode: "edit", task })}>Edit</ActionMenuItem>
                                    <ActionMenuItem onClick={() => setRubricTarget(task)}>Rubric</ActionMenuItem>
                                    <ActionMenuItem danger onClick={() => setDeleteTarget(task)}>
                                        Delete
                                    </ActionMenuItem>
                                </ActionMenu>
                            </div>
                        ))}
                    </div>

                    <InstructorPagination pagination={pagination} onPageChange={setPage} onLimitChange={setLimit} />
                </div>
            )}

            <TaskFormModal courseId={courseId} target={taskModal} onClose={() => setTaskModal(null)} onSaved={() => { setTaskModal(null); refetch(); }} />

            <RubricModal task={rubricTarget} onClose={() => setRubricTarget(null)} />

            <ConfirmDialog
                tone="instructor"
                open={Boolean(deleteTarget)}
                onClose={() => setDeleteTarget(null)}
                onConfirm={confirmDelete}
                busy={deleting}
                title="Delete this task?"
                description={deleteTarget ? `"${deleteTarget.title}" and any student submissions/grades for it will be deleted.` : ""}
                confirmLabel="Delete"
            />
        </div>
    );
}

function toDateInputValue(value) {
    if (!value) return "";
    return new Date(value).toISOString().slice(0, 10);
}

function TaskFormModal({ courseId, target, onClose, onSaved }) {
    const [fields, setFields] = useState({ title: "", description: "", totalMarks: "", dueDate: "", isPeerReviewed: false });
    const [attachment, setAttachment] = useState(null);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");

    const open = Boolean(target);
    const isEdit = target?.mode === "edit";

    useEffect(() => {
        if (target) {
            setFields(
                isEdit
                    ? {
                          title: target.task.title,
                          description: target.task.description || "",
                          totalMarks: target.task.total_marks || "",
                          dueDate: toDateInputValue(target.task.due_date),
                          isPeerReviewed: Boolean(target.task.is_peer_reviewed)
                      }
                    : { title: "", description: "", totalMarks: "", dueDate: "", isPeerReviewed: false }
            );
            setAttachment(null);
            setError("");
        }
    }, [target, isEdit]);

    const submit = async (e) => {
        e.preventDefault();
        setSaving(true);
        setError("");
        try {
            const payload = {
                title: fields.title,
                description: fields.description || undefined,
                totalMarks: fields.totalMarks || undefined,
                dueDate: fields.dueDate || undefined,
                isPeerReviewed: fields.isPeerReviewed,
                attachment
            };
            if (isEdit) await tasksApi.updateTask(target.task.id, payload);
            else await tasksApi.createTask(courseId, payload);
            onSaved();
        } catch (err) {
            setError(apiErrorMessage(err));
        } finally {
            setSaving(false);
        }
    };

    return (
        <Modal open={open} onClose={onClose} title={isEdit ? "Edit task" : "Assign a new task"} tone="instructor">
            <form onSubmit={submit}>
                {error && <p className="mb-3 text-sm font-medium text-rose-600">{error}</p>}
                <FormField label="Title">
                    <input className={inputClass} value={fields.title} onChange={(e) => setFields({ ...fields, title: e.target.value })} required autoFocus />
                </FormField>
                <FormField label="Description (optional)">
                    <textarea className={inputClass} rows={3} value={fields.description} onChange={(e) => setFields({ ...fields, description: e.target.value })} />
                </FormField>
                <div className="grid gap-3 sm:grid-cols-2">
                    <FormField label="Due date (optional)">
                        <input type="date" className={inputClass} value={fields.dueDate} onChange={(e) => setFields({ ...fields, dueDate: e.target.value })} />
                    </FormField>
                    <FormField label="Max score (optional)">
                        <input type="number" min="1" className={inputClass} value={fields.totalMarks} onChange={(e) => setFields({ ...fields, totalMarks: e.target.value })} />
                    </FormField>
                </div>
                <label className="mb-4 flex items-center gap-2 text-sm text-[#344638]">
                    <input
                        type="checkbox"
                        checked={fields.isPeerReviewed}
                        onChange={(e) => setFields({ ...fields, isPeerReviewed: e.target.checked })}
                    />
                    Peer reviewed - auto-assign 2 classmates to review each submission anonymously
                </label>
                <FormField label={isEdit ? "Replace attachment (optional)" : "Attachment (optional)"}>
                    <input type="file" onChange={(e) => setAttachment(e.target.files?.[0] || null)} />
                    {isEdit && target.task.attachment_url && !attachment && (
                        <a href={target.task.attachment_url} target="_blank" rel="noreferrer" className="mt-1.5 block text-xs text-[#52765b] hover:underline">
                            View current attachment
                        </a>
                    )}
                </FormField>
                <div className="flex justify-end gap-2">
                    <Button tone="instructor" type="button" variant="secondary" onClick={onClose} disabled={saving}>
                        Cancel
                    </Button>
                    <Button tone="instructor" type="submit" disabled={saving}>
                        {saving ? "Saving..." : isEdit ? "Save changes" : "Assign task"}
                    </Button>
                </div>
            </form>
        </Modal>
    );
}

function RubricModal({ task, onClose }) {
    const toast = useToast();
    const open = Boolean(task);
    const [criteria, setCriteria] = useState([]);
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        if (!task) return;
        tasksApi.getRubric(task.id).then((rows) => {
            setCriteria(rows.length > 0 ? rows.map((r) => ({ label: r.label, maxMarks: r.max_marks })) : [{ label: "", maxMarks: 10 }]);
        });
    }, [task]);

    const update = (i, patch) => setCriteria((c) => c.map((item, idx) => (idx === i ? { ...item, ...patch } : item)));
    const add = () => setCriteria((c) => [...c, { label: "", maxMarks: 10 }]);
    const remove = (i) => setCriteria((c) => c.filter((_, idx) => idx !== i));

    const totalMax = criteria.reduce((sum, c) => sum + (Number(c.maxMarks) || 0), 0);

    const save = async (e) => {
        e.preventDefault();
        setSaving(true);
        try {
            await tasksApi.saveRubric(task.id, criteria.filter((c) => c.label.trim()));
            toast.success("Rubric saved");
            onClose();
        } catch (err) {
            toast.error(apiErrorMessage(err));
        } finally {
            setSaving(false);
        }
    };

    return (
        <Modal open={open} onClose={onClose} title={task ? `Rubric for "${task.title}"` : "Rubric"} maxWidth="max-w-lg" tone="instructor">
            <p className="mb-4 text-xs text-[#8a948b]">
                Optional - define grading criteria. When grading, scores per criterion must add up to the total marks you enter.
                {task?.total_marks ? ` This task's total: ${task.total_marks}.` : ""}
            </p>
            <form onSubmit={save}>
                <div className="space-y-2">
                    {criteria.map((c, i) => (
                        <div key={i} className="flex items-center gap-2">
                            <input
                                className={`${inputClass} flex-1`}
                                placeholder="Criterion (e.g. Code Quality)"
                                value={c.label}
                                onChange={(e) => update(i, { label: e.target.value })}
                            />
                            <input
                                type="number"
                                min="1"
                                className={`${inputClass} w-20`}
                                value={c.maxMarks}
                                onChange={(e) => update(i, { maxMarks: e.target.value })}
                            />
                            <button type="button" onClick={() => remove(i)} className="shrink-0 text-xs text-rose-600 hover:underline">
                                Remove
                            </button>
                        </div>
                    ))}
                </div>
                <div className="mt-2 flex items-center justify-between">
                    <button type="button" onClick={add} className="text-sm font-semibold text-[#52765b] hover:underline">
                        + Add criterion
                    </button>
                    <span className="text-xs text-[#8a948b]">Total: {totalMax}</span>
                </div>
                <div className="mt-6 flex justify-end gap-2">
                    <Button tone="instructor" type="button" variant="secondary" onClick={onClose} disabled={saving}>
                        Cancel
                    </Button>
                    <Button tone="instructor" type="submit" disabled={saving}>
                        {saving ? "Saving..." : "Save rubric"}
                    </Button>
                </div>
            </form>
        </Modal>
    );
}
