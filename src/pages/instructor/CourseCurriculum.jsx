import { useEffect, useState } from "react";
import { useOutletContext } from "react-router-dom";
import * as coursesApi from "../../api/courses.js";
import { apiErrorMessage } from "../../api/client.js";
import Button from "../../components/Button.jsx";
import Modal from "../../components/Modal.jsx";
import ConfirmDialog from "../../components/ConfirmDialog.jsx";
import FormField, { inputClass } from "../../components/FormField.jsx";

export default function CourseCurriculum() {
    const { course, reload } = useOutletContext();
    const [moduleModal, setModuleModal] = useState(null); // { mode: "add" } | { mode: "edit", module }
    const [lessonModal, setLessonModal] = useState(null); // { mode: "add", moduleId } | { mode: "edit", lesson }
    const [deleteModuleTarget, setDeleteModuleTarget] = useState(null);
    const [deleteLessonTarget, setDeleteLessonTarget] = useState(null);
    const [deleting, setDeleting] = useState(false);

    const confirmDeleteModule = async () => {
        setDeleting(true);
        try {
            await coursesApi.deleteModule(deleteModuleTarget.id);
            setDeleteModuleTarget(null);
            reload();
        } catch (err) {
            alert(apiErrorMessage(err));
        } finally {
            setDeleting(false);
        }
    };

    const confirmDeleteLesson = async () => {
        setDeleting(true);
        try {
            await coursesApi.deleteLesson(deleteLessonTarget.id);
            setDeleteLessonTarget(null);
            reload();
        } catch (err) {
            alert(apiErrorMessage(err));
        } finally {
            setDeleting(false);
        }
    };

    return (
        <div>
            <div className="mb-3 flex items-center justify-between">
                <h3 className="font-medium text-[#344638]">Curriculum</h3>
                <Button variant="secondary" onClick={() => setModuleModal({ mode: "add" })}>
                    + Add module
                </Button>
            </div>
            <div className="space-y-4">
                {course.curriculum?.map((module) => (
                    <ModuleCard
                        key={module.id}
                        module={module}
                        onEditModule={() => setModuleModal({ mode: "edit", module })}
                        onDeleteModule={() => setDeleteModuleTarget(module)}
                        onAddLesson={() => setLessonModal({ mode: "add", moduleId: module.id })}
                        onEditLesson={(lesson) => setLessonModal({ mode: "edit", lesson })}
                        onDeleteLesson={(lesson) => setDeleteLessonTarget(lesson)}
                        onTogglePublish={async (lesson) => {
                            await coursesApi.toggleLessonPublish(lesson.id);
                            reload();
                        }}
                    />
                ))}
                {(!course.curriculum || course.curriculum.length === 0) && (
                    <p className="rounded-2xl border border-dashed border-[#dde6dc] bg-white p-6 text-center text-sm text-[#8a948b]">
                        No modules yet. Add your first one to start building the curriculum.
                    </p>
                )}
            </div>

            <ModuleFormModal
                target={moduleModal}
                courseId={course.id}
                onClose={() => setModuleModal(null)}
                onSaved={() => {
                    setModuleModal(null);
                    reload();
                }}
            />

            <LessonFormModal
                target={lessonModal}
                onClose={() => setLessonModal(null)}
                onSaved={() => {
                    setLessonModal(null);
                    reload();
                }}
            />

            <ConfirmDialog
                open={Boolean(deleteModuleTarget)}
                onClose={() => setDeleteModuleTarget(null)}
                onConfirm={confirmDeleteModule}
                busy={deleting}
                title="Delete this module?"
                description={deleteModuleTarget ? `"${deleteModuleTarget.title}" and all its lessons will be deleted.` : ""}
                confirmLabel="Delete"
            />

            <ConfirmDialog
                open={Boolean(deleteLessonTarget)}
                onClose={() => setDeleteLessonTarget(null)}
                onConfirm={confirmDeleteLesson}
                busy={deleting}
                title="Delete this lesson?"
                description={deleteLessonTarget ? `"${deleteLessonTarget.title}" will be permanently removed.` : ""}
                confirmLabel="Delete"
            />
        </div>
    );
}

function ModuleCard({ module, onEditModule, onDeleteModule, onAddLesson, onEditLesson, onDeleteLesson, onTogglePublish }) {
    return (
        <div className="rounded-2xl border border-[#e7ece5] bg-white p-4 sm:p-5">
            <div className="flex items-center justify-between gap-2">
                <h4 className="font-semibold text-[#344638]">{module.title}</h4>
                <div className="flex flex-wrap gap-2 text-sm">
                    <button className="text-[#52765b] hover:underline" onClick={onEditModule}>
                        Edit
                    </button>
                    <button className="text-[#52765b] hover:underline" onClick={onAddLesson}>
                        + Lesson
                    </button>
                    <button className="text-rose-600 hover:underline" onClick={onDeleteModule}>
                        Delete
                    </button>
                </div>
            </div>

            <ul className="mt-3 divide-y divide-[#f0f2ef]">
                {module.lessons.map((lesson) => (
                    <li key={lesson.id} className="flex flex-wrap items-center justify-between gap-2 py-2.5 first:pt-0 last:pb-0">
                        <span className="text-sm text-[#344638]">
                            {lesson.title}{" "}
                            <span className={`ml-2 text-xs font-medium ${lesson.status === "published" ? "text-emerald-600" : "text-gray-400"}`}>
                                {lesson.status}
                            </span>
                        </span>
                        <span className="flex gap-3 text-sm">
                            <button className="text-[#52765b] hover:underline" onClick={() => onEditLesson(lesson)}>
                                Edit
                            </button>
                            <button className="text-[#52765b] hover:underline" onClick={() => onTogglePublish(lesson)}>
                                {lesson.status === "published" ? "Unpublish" : "Publish"}
                            </button>
                            <button className="text-rose-600 hover:underline" onClick={() => onDeleteLesson(lesson)}>
                                Delete
                            </button>
                        </span>
                    </li>
                ))}
                {module.lessons.length === 0 && <li className="py-2 text-sm text-[#8a948b]">No lessons in this module yet.</li>}
            </ul>
        </div>
    );
}

function ModuleFormModal({ target, courseId, onClose, onSaved }) {
    const [title, setTitle] = useState("");
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");

    const open = Boolean(target);
    const isEdit = target?.mode === "edit";

    useEffect(() => {
        if (target) {
            setTitle(isEdit ? target.module.title : "");
            setError("");
        }
    }, [target, isEdit]);

    const submit = async (e) => {
        e.preventDefault();
        setSaving(true);
        setError("");
        try {
            if (isEdit) await coursesApi.updateModule(target.module.id, { title: title.trim() });
            else await coursesApi.createModule(courseId, { title: title.trim() });
            onSaved();
        } catch (err) {
            setError(apiErrorMessage(err));
        } finally {
            setSaving(false);
        }
    };

    return (
        <Modal open={open} onClose={onClose} title={isEdit ? "Edit module" : "Add module"} maxWidth="max-w-sm">
            <form onSubmit={submit}>
                {error && <p className="mb-3 text-sm font-medium text-rose-600">{error}</p>}
                <FormField label="Module title">
                    <input className={inputClass} value={title} onChange={(e) => setTitle(e.target.value)} required autoFocus />
                </FormField>
                <div className="flex justify-end gap-2">
                    <Button type="button" variant="secondary" onClick={onClose} disabled={saving}>
                        Cancel
                    </Button>
                    <Button type="submit" disabled={saving}>
                        {saving ? "Saving..." : isEdit ? "Save changes" : "Add module"}
                    </Button>
                </div>
            </form>
        </Modal>
    );
}

function LessonFormModal({ target, onClose, onSaved }) {
    const [fields, setFields] = useState({ title: "", description: "" });
    const [video, setVideo] = useState(null);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");

    const open = Boolean(target);
    const isEdit = target?.mode === "edit";

    useEffect(() => {
        if (target) {
            setFields(
                isEdit
                    ? { title: target.lesson.title, description: target.lesson.description || "" }
                    : { title: "", description: "" }
            );
            setVideo(null);
            setError("");
        }
    }, [target, isEdit]);

    const submit = async (e) => {
        e.preventDefault();
        setSaving(true);
        setError("");
        try {
            if (isEdit) {
                await coursesApi.updateLesson(target.lesson.id, { ...fields, video });
            } else {
                await coursesApi.createLesson(target.moduleId, { ...fields, contentType: "video", video });
            }
            onSaved();
        } catch (err) {
            setError(apiErrorMessage(err));
        } finally {
            setSaving(false);
        }
    };

    return (
        <Modal open={open} onClose={onClose} title={isEdit ? "Edit lesson" : "Add lesson"}>
            <form onSubmit={submit}>
                {error && <p className="mb-3 text-sm font-medium text-rose-600">{error}</p>}
                <FormField label="Lesson title">
                    <input className={inputClass} value={fields.title} onChange={(e) => setFields({ ...fields, title: e.target.value })} required autoFocus />
                </FormField>
                <FormField label="Description (optional)">
                    <textarea className={inputClass} rows={3} value={fields.description} onChange={(e) => setFields({ ...fields, description: e.target.value })} />
                </FormField>
                <FormField label={isEdit ? "Replace video (optional)" : "Video"}>
                    <input type="file" accept="video/*" onChange={(e) => setVideo(e.target.files?.[0] || null)} />
                    {isEdit && target.lesson.video_url && !video && (
                        <span className="mt-1.5 block text-[11px] text-[#929c93]">A video is already uploaded - choose a new one only to replace it.</span>
                    )}
                </FormField>
                <div className="flex justify-end gap-2">
                    <Button type="button" variant="secondary" onClick={onClose} disabled={saving}>
                        Cancel
                    </Button>
                    <Button type="submit" disabled={saving}>
                        {saving ? "Saving..." : isEdit ? "Save changes" : "Add lesson"}
                    </Button>
                </div>
            </form>
        </Modal>
    );
}
