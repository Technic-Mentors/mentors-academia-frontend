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
import Pagination from "../../components/Pagination.jsx";
import FormField, { inputClass } from "../../components/FormField.jsx";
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
                <h2 className="text-lg font-semibold text-[#26392e]">Tasks</h2>
                <Button onClick={() => setTaskModal({ mode: "add" })}>+ Assign task</Button>
            </div>

            {data.length === 0 ? (
                <EmptyState title="No tasks assigned yet" />
            ) : (
                <div className="space-y-2 mb-2">
                    {data.map((task) => (
                        <div key={task.id} className="flex items-center justify-between gap-3 rounded-xl border border-[#e7ece5] bg-white p-4">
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
                                <ActionMenuItem danger onClick={() => setDeleteTarget(task)}>
                                    Delete
                                </ActionMenuItem>
                            </ActionMenu>
                        </div>
                    ))}
                </div>
            )}
            <Pagination pagination={pagination} onPageChange={setPage} onLimitChange={setLimit} />

            <TaskFormModal courseId={courseId} target={taskModal} onClose={() => setTaskModal(null)} onSaved={() => { setTaskModal(null); refetch(); }} />

            <ConfirmDialog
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
        <Modal open={open} onClose={onClose} title={isEdit ? "Edit task" : "Assign a new task"}>
            <form onSubmit={submit}>
                {error && <p className="mb-3 text-sm font-medium text-rose-600">{error}</p>}
                <FormField label="Title">
                    <input className={inputClass} value={fields.title} onChange={(e) => setFields({ ...fields, title: e.target.value })} required autoFocus />
                </FormField>
                <FormField label="Description (optional)">
                    <textarea className={inputClass} rows={3} value={fields.description} onChange={(e) => setFields({ ...fields, description: e.target.value })} />
                </FormField>
                <div className="grid gap-3 sm:grid-cols-2">
                    <FormField label="Total marks (optional)">
                        <input type="number" min="1" className={inputClass} value={fields.totalMarks} onChange={(e) => setFields({ ...fields, totalMarks: e.target.value })} />
                    </FormField>
                    <FormField label="Due date (optional)">
                        <input type="date" className={inputClass} value={fields.dueDate} onChange={(e) => setFields({ ...fields, dueDate: e.target.value })} />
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
                    <Button type="button" variant="secondary" onClick={onClose} disabled={saving}>
                        Cancel
                    </Button>
                    <Button type="submit" disabled={saving}>
                        {saving ? "Saving..." : isEdit ? "Save changes" : "Assign task"}
                    </Button>
                </div>
            </form>
        </Modal>
    );
}
