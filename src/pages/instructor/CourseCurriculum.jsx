import { useEffect, useState, useCallback } from "react";
import { useOutletContext } from "react-router-dom";
import * as coursesApi from "../../api/courses.js";
import * as quizzesApi from "../../api/quizzes.js";
import * as discussionsApi from "../../api/discussions.js";
import * as resourcesApi from "../../api/resources.js";
import { apiErrorMessage } from "../../api/client.js";
import { useToast } from "../../context/ToastContext.jsx";
import { isYoutubeUrl } from "../../utils/youtube.js";
import Button from "../../components/Button.jsx";
import Modal from "../../components/Modal.jsx";
import ConfirmDialog from "../../components/ConfirmDialog.jsx";
import FormField, { instructorInputClass as inputClass } from "../../components/FormField.jsx";
import ActionMenu, { ActionMenuItem } from "../../components/ActionMenu.jsx";
import Icon from "../../components/Icon.jsx";

export default function CourseCurriculum() {
    const toast = useToast();
    const { course, reload } = useOutletContext();
    const [moduleModal, setModuleModal] = useState(null); // { mode: "add" } | { mode: "edit", module }
    const [lessonModal, setLessonModal] = useState(null); // { mode: "add", moduleId } | { mode: "edit", lesson }
    const [quizModal, setQuizModal] = useState(null); // { lesson }
    const [discussionModal, setDiscussionModal] = useState(null); // { lesson }
    const [resourcesModal, setResourcesModal] = useState(null); // { lesson }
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
            toast.error(apiErrorMessage(err));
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
            toast.error(apiErrorMessage(err));
        } finally {
            setDeleting(false);
        }
    };

    return (
        <div>
            <div className="mb-3 flex items-center justify-between">
                <h3 className="font-medium text-[#344638]">Curriculum</h3>
                <Button tone="instructor" variant="secondary" onClick={() => setModuleModal({ mode: "add" })}>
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
                        onManageQuiz={(lesson) => setQuizModal({ lesson })}
                        onManageDiscussion={(lesson) => setDiscussionModal({ lesson })}
                        onManageResources={(lesson) => setResourcesModal({ lesson })}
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

            <QuizBuilderModal
                target={quizModal}
                onClose={() => setQuizModal(null)}
                onSaved={() => {
                    setQuizModal(null);
                    reload();
                }}
            />

            <DiscussionModal target={discussionModal} onClose={() => setDiscussionModal(null)} />

            <ResourcesModal target={resourcesModal} onClose={() => setResourcesModal(null)} onChanged={reload} />

            <ConfirmDialog
                tone="instructor"
                open={Boolean(deleteModuleTarget)}
                onClose={() => setDeleteModuleTarget(null)}
                onConfirm={confirmDeleteModule}
                busy={deleting}
                title="Delete this module?"
                description={deleteModuleTarget ? `"${deleteModuleTarget.title}" and all its lessons will be deleted.` : ""}
                confirmLabel="Delete"
            />

            <ConfirmDialog
                tone="instructor"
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

function ModuleCard({ module, onEditModule, onDeleteModule, onAddLesson, onEditLesson, onDeleteLesson, onTogglePublish, onManageQuiz, onManageDiscussion, onManageResources }) {
    return (
        <div className="rounded-2xl border border-[#e7ece5] bg-white p-4 sm:p-5">
            <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                    <h4 className="font-semibold text-[#344638]">{module.title}</h4>
                    <span className="rounded-full bg-[#f0f3ef] px-2 py-0.5 text-[11px] font-semibold text-[#6c7f6e]">
                        {module.lessons.length} {module.lessons.length === 1 ? "lesson" : "lessons"}
                    </span>
                </div>
                <ActionMenu>
                    <ActionMenuItem onClick={onEditModule}>Edit</ActionMenuItem>
                    <ActionMenuItem onClick={onAddLesson}>+ Lesson</ActionMenuItem>
                    <ActionMenuItem danger onClick={onDeleteModule}>
                        Delete
                    </ActionMenuItem>
                </ActionMenu>
            </div>

            <ul className="mt-3 divide-y divide-[#f0f2ef]">
                {module.lessons.map((lesson) => (
                    <li key={lesson.id} className="flex flex-wrap items-center justify-between gap-2 py-2.5 first:pt-0 last:pb-0">
                        <span className="text-sm text-[#344638]">
                            {lesson.title}{" "}
                            <span className={`ml-2 text-xs font-medium ${lesson.status === "published" ? "text-emerald-600" : "text-gray-400"}`}>
                                {lesson.status}
                            </span>
                            {lesson.is_preview && (
                                <span className="ml-2 rounded-full bg-[#edf3ed] px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-[#52735b]">Preview</span>
                            )}
                            {lesson.has_quiz && (
                                <span className="ml-2 rounded-full bg-[#eef1ec] px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-[#6c7f6e]">Quiz</span>
                            )}
                            {lesson.has_resources && (
                                <span className="ml-2 inline-flex items-center gap-1 rounded-full bg-[#eef1ec] px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-[#6c7f6e]">
                                    <Icon name="paperclip" className="h-2.5 w-2.5" />
                                    Resources
                                </span>
                            )}
                        </span>
                        <ActionMenu>
                            <ActionMenuItem onClick={() => onEditLesson(lesson)}>Edit</ActionMenuItem>
                            <ActionMenuItem onClick={() => onManageQuiz(lesson)}>{lesson.has_quiz ? "Edit quiz" : "+ Quiz"}</ActionMenuItem>
                            <ActionMenuItem onClick={() => onManageDiscussion(lesson)}>Q&A</ActionMenuItem>
                            <ActionMenuItem onClick={() => onManageResources(lesson)}>Resources</ActionMenuItem>
                            <ActionMenuItem onClick={() => onTogglePublish(lesson)}>{lesson.status === "published" ? "Unpublish" : "Publish"}</ActionMenuItem>
                            <ActionMenuItem danger onClick={() => onDeleteLesson(lesson)}>
                                Delete
                            </ActionMenuItem>
                        </ActionMenu>
                    </li>
                ))}
                {module.lessons.length === 0 && <li className="py-2 text-sm text-[#8a948b]">No lessons in this module yet.</li>}
            </ul>
        </div>
    );
}

function ModuleFormModal({ target, courseId, onClose, onSaved }) {
    const [title, setTitle] = useState("");
    const [position, setPosition] = useState("");
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");

    const open = Boolean(target);
    const isEdit = target?.mode === "edit";

    useEffect(() => {
        if (target) {
            setTitle(isEdit ? target.module.title : "");
            setPosition(isEdit && target.module.position != null ? String(target.module.position) : "");
            setError("");
        }
    }, [target, isEdit]);

    const submit = async (e) => {
        e.preventDefault();
        setSaving(true);
        setError("");
        try {
            const payload = { title: title.trim(), position: position === "" ? undefined : Number(position) };
            if (isEdit) await coursesApi.updateModule(target.module.id, payload);
            else await coursesApi.createModule(courseId, payload);
            onSaved();
        } catch (err) {
            setError(apiErrorMessage(err));
        } finally {
            setSaving(false);
        }
    };

    return (
        <Modal open={open} onClose={onClose} title={isEdit ? "Edit module" : "Add module"} maxWidth="max-w-sm" tone="instructor">
            <form onSubmit={submit}>
                {error && <p className="mb-3 text-sm font-medium text-rose-600">{error}</p>}
                <FormField label="Module title">
                    <input className={inputClass} value={title} onChange={(e) => setTitle(e.target.value)} required autoFocus placeholder="Enter module title" />
                </FormField>
                <FormField label="Position (optional)">
                    <input
                        type="number"
                        min="0"
                        className={inputClass}
                        value={position}
                        onChange={(e) => setPosition(e.target.value)}
                        placeholder="e.g. 1"
                    />
                </FormField>
                <div className="flex justify-end gap-2">
                    <Button tone="instructor" type="button" variant="secondary" onClick={onClose} disabled={saving}>
                        Cancel
                    </Button>
                    <Button tone="instructor" type="submit" disabled={saving}>
                        {saving ? "Saving..." : isEdit ? "Save changes" : "Add module"}
                    </Button>
                </div>
            </form>
        </Modal>
    );
}

// Formats an ISO datetime as the local "YYYY-MM-DDTHH:mm" a <input type="datetime-local">
// needs, so editing a lesson shows its existing release date/time in the viewer's
// own timezone rather than UTC.
function toDatetimeLocalValue(isoString) {
    if (!isoString) return "";
    const d = new Date(isoString);
    const pad = (n) => String(n).padStart(2, "0");
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function LessonFormModal({ target, onClose, onSaved }) {
    const [fields, setFields] = useState({ title: "", description: "" });
    const [videoUrl, setVideoUrl] = useState("");
    const [video, setVideo] = useState(null);
    const [durationMinutes, setDurationMinutes] = useState("");
    const [isPreview, setIsPreview] = useState(false);
    const [releaseAt, setReleaseAt] = useState("");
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
            setVideoUrl(isEdit && isYoutubeUrl(target.lesson.video_url) ? target.lesson.video_url : "");
            setVideo(null);
            setDurationMinutes(isEdit && target.lesson.duration_seconds ? String(Math.round(target.lesson.duration_seconds / 60)) : "");
            setIsPreview(isEdit ? Boolean(target.lesson.is_preview) : false);
            setReleaseAt(isEdit ? toDatetimeLocalValue(target.lesson.release_at) : "");
            setError("");
        }
    }, [target, isEdit]);

    const submit = async (e) => {
        e.preventDefault();
        setSaving(true);
        setError("");
        try {
            const payload = {
                ...fields,
                video,
                videoUrl: videoUrl.trim() || undefined,
                durationSeconds: durationMinutes === "" ? undefined : Math.round(Number(durationMinutes) * 60),
                isPreview,
                releaseAt: releaseAt ? new Date(releaseAt).toISOString() : isEdit ? "" : undefined
            };
            if (isEdit) {
                await coursesApi.updateLesson(target.lesson.id, payload);
            } else {
                await coursesApi.createLesson(target.moduleId, { ...payload, contentType: "video" });
            }
            onSaved();
        } catch (err) {
            setError(apiErrorMessage(err));
        } finally {
            setSaving(false);
        }
    };

    return (
        <Modal open={open} onClose={onClose} title={isEdit ? "Edit lesson" : "Add lesson"} tone="instructor">
            <form onSubmit={submit}>
                {error && <p className="mb-3 text-sm font-medium text-rose-600">{error}</p>}
                <FormField label="Lesson title">
                    <input className={inputClass} value={fields.title} onChange={(e) => setFields({ ...fields, title: e.target.value })} required autoFocus />
                </FormField>
                <FormField label="Description (optional)">
                    <textarea className={inputClass} rows={3} value={fields.description} onChange={(e) => setFields({ ...fields, description: e.target.value })} />
                </FormField>
                <FormField label="YouTube video link (optional)">
                    <input
                        type="url"
                        className={inputClass}
                        placeholder="https://www.youtube.com/watch?v=..."
                        value={videoUrl}
                        onChange={(e) => {
                            setVideoUrl(e.target.value);
                            if (e.target.value.trim()) setVideo(null);
                        }}
                    />
                </FormField>
                <FormField label={isEdit ? "Or replace with an uploaded video (optional)" : "Or upload a video file (optional)"}>
                    <input
                        type="file"
                        accept="video/*"
                        onChange={(e) => {
                            setVideo(e.target.files?.[0] || null);
                            if (e.target.files?.[0]) setVideoUrl("");
                        }}
                    />
                    {isEdit && target.lesson.video_url && !video && !videoUrl && (
                        <span className="mt-1.5 block text-[11px] text-[#929c93]">A video is already set - add a link or choose a file only to replace it.</span>
                    )}
                </FormField>
                <FormField label="Duration (mins, optional)">
                    <input
                        type="number"
                        min="0"
                        className={inputClass}
                        value={durationMinutes}
                        onChange={(e) => setDurationMinutes(e.target.value)}
                        placeholder="e.g. 15"
                    />
                </FormField>
                <label className="mb-5 flex items-start gap-2.5 text-sm text-[#4a564c]">
                    <input type="checkbox" className="mt-0.5" checked={isPreview} onChange={(e) => setIsPreview(e.target.checked)} />
                    <span>
                        Free preview
                        <span className="block text-xs text-[#929c93]">Anyone can watch this lesson's video on the public course page, without enrolling.</span>
                    </span>
                </label>
                <FormField label="Release date (optional)">
                    <input
                        type="datetime-local"
                        className={inputClass}
                        value={releaseAt}
                        onChange={(e) => setReleaseAt(e.target.value)}
                    />
                    <span className="mt-1.5 block text-[11px] text-[#929c93]">
                        {releaseAt
                            ? "Students can't access this lesson until this date/time."
                            : "Leave blank to make it available as soon as it's published."}
                    </span>
                    {releaseAt && (
                        <button type="button" className="mt-1.5 text-[11px] font-semibold text-[#52765b] hover:underline" onClick={() => setReleaseAt("")}>
                            Clear release date
                        </button>
                    )}
                </FormField>
                <div className="flex justify-end gap-2">
                    <Button tone="instructor" type="button" variant="secondary" onClick={onClose} disabled={saving}>
                        Cancel
                    </Button>
                    <Button tone="instructor" type="submit" disabled={saving}>
                        {saving ? "Saving..." : isEdit ? "Save changes" : "Add lesson"}
                    </Button>
                </div>
            </form>
        </Modal>
    );
}

const emptyQuestion = () => ({
    text: "",
    options: [
        { text: "", isCorrect: true },
        { text: "", isCorrect: false }
    ]
});

function QuizBuilderModal({ target, onClose, onSaved }) {
    const [title, setTitle] = useState("");
    const [passingScore, setPassingScore] = useState(70);
    const [questions, setQuestions] = useState([emptyQuestion()]);
    const [hasExisting, setHasExisting] = useState(false);
    const [loading, setLoading] = useState(false);
    const [saving, setSaving] = useState(false);
    const [deleting, setDeleting] = useState(false);
    const [error, setError] = useState("");

    const open = Boolean(target);

    useEffect(() => {
        if (!target) return;
        setLoading(true);
        setError("");
        quizzesApi
            .getQuizForLesson(target.lesson.id)
            .then((quiz) => {
                if (quiz) {
                    setTitle(quiz.title);
                    setPassingScore(quiz.passing_score);
                    setQuestions(
                        quiz.questions.map((q) => ({
                            text: q.question_text,
                            options: q.options.map((o) => ({ text: o.option_text, isCorrect: Boolean(o.is_correct) }))
                        }))
                    );
                    setHasExisting(true);
                } else {
                    setTitle("");
                    setPassingScore(70);
                    setQuestions([emptyQuestion()]);
                    setHasExisting(false);
                }
            })
            .catch((err) => setError(apiErrorMessage(err)))
            .finally(() => setLoading(false));
    }, [target]);

    const updateQuestion = (qi, patch) => setQuestions((qs) => qs.map((q, i) => (i === qi ? { ...q, ...patch } : q)));
    const updateOption = (qi, oi, patch) =>
        setQuestions((qs) => qs.map((q, i) => (i === qi ? { ...q, options: q.options.map((o, j) => (j === oi ? { ...o, ...patch } : o)) } : q)));
    const setCorrect = (qi, oi) =>
        setQuestions((qs) => qs.map((q, i) => (i === qi ? { ...q, options: q.options.map((o, j) => ({ ...o, isCorrect: j === oi })) } : q)));
    const addQuestion = () => setQuestions((qs) => [...qs, emptyQuestion()]);
    const removeQuestion = (qi) => setQuestions((qs) => qs.filter((_, i) => i !== qi));
    const addOption = (qi) =>
        setQuestions((qs) => qs.map((q, i) => (i === qi && q.options.length < 6 ? { ...q, options: [...q.options, { text: "", isCorrect: false }] } : q)));
    const removeOption = (qi, oi) =>
        setQuestions((qs) => qs.map((q, i) => (i === qi && q.options.length > 2 ? { ...q, options: q.options.filter((_, j) => j !== oi) } : q)));

    const submit = async (e) => {
        e.preventDefault();
        setSaving(true);
        setError("");
        try {
            await quizzesApi.saveQuiz(target.lesson.id, { title: title.trim(), passingScore: Number(passingScore), questions });
            onSaved();
        } catch (err) {
            setError(apiErrorMessage(err));
        } finally {
            setSaving(false);
        }
    };

    const handleDelete = async () => {
        if (!window.confirm("Delete this quiz? Students will lose their attempt history for it.")) return;
        setDeleting(true);
        setError("");
        try {
            await quizzesApi.deleteQuiz(target.lesson.id);
            onSaved();
        } catch (err) {
            setError(apiErrorMessage(err));
        } finally {
            setDeleting(false);
        }
    };

    return (
        <Modal open={open} onClose={onClose} title={target ? `Quiz for "${target.lesson.title}"` : "Quiz"} maxWidth="max-w-2xl" tone="instructor">
            {loading ? (
                <p className="text-sm text-[#8a948b]">Loading...</p>
            ) : (
                <form onSubmit={submit}>
                    {error && <p className="mb-3 text-sm font-medium text-rose-600">{error}</p>}
                    <div className="grid gap-3 sm:grid-cols-[1fr_140px]">
                        <FormField label="Quiz title">
                            <input className={inputClass} value={title} onChange={(e) => setTitle(e.target.value)} required autoFocus />
                        </FormField>
                        <FormField label="Passing score (%)">
                            <input
                                type="number"
                                min="1"
                                max="100"
                                className={inputClass}
                                value={passingScore}
                                onChange={(e) => setPassingScore(e.target.value)}
                                required
                            />
                        </FormField>
                    </div>

                    <div className="mt-2 max-h-[45vh] space-y-4 overflow-y-auto pr-1">
                        {questions.map((question, qi) => (
                            <div key={qi} className="rounded-2xl border border-[#e7ece5] bg-[#fafbf8] p-4">
                                <div className="flex items-start gap-2">
                                    <input
                                        className={`${inputClass} flex-1`}
                                        placeholder={`Question ${qi + 1}`}
                                        value={question.text}
                                        onChange={(e) => updateQuestion(qi, { text: e.target.value })}
                                        required
                                    />
                                    {questions.length > 1 && (
                                        <button
                                            type="button"
                                            onClick={() => removeQuestion(qi)}
                                            className="shrink-0 rounded-full px-3 py-2 text-xs font-semibold text-rose-600 hover:bg-rose-50"
                                        >
                                            Remove
                                        </button>
                                    )}
                                </div>
                                <div className="mt-3 space-y-2">
                                    {question.options.map((option, oi) => (
                                        <div key={oi} className="flex items-center gap-2">
                                            <input
                                                type="radio"
                                                name={`correct-${qi}`}
                                                checked={option.isCorrect}
                                                onChange={() => setCorrect(qi, oi)}
                                                title="Mark as the correct answer"
                                            />
                                            <input
                                                className={`${inputClass} flex-1`}
                                                placeholder={`Option ${oi + 1}`}
                                                value={option.text}
                                                onChange={(e) => updateOption(qi, oi, { text: e.target.value })}
                                                required
                                            />
                                            {question.options.length > 2 && (
                                                <button type="button" onClick={() => removeOption(qi, oi)} className="shrink-0 text-xs text-rose-600 hover:underline">
                                                    ×
                                                </button>
                                            )}
                                        </div>
                                    ))}
                                    {question.options.length < 6 && (
                                        <button type="button" onClick={() => addOption(qi)} className="text-xs font-semibold text-[#52765b] hover:underline">
                                            + Add option
                                        </button>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>

                    <button type="button" onClick={addQuestion} className="mt-3 text-sm font-semibold text-[#52765b] hover:underline">
                        + Add question
                    </button>

                    <div className="mt-6 flex items-center justify-between gap-2">
                        {hasExisting ? (
                            <button
                                type="button"
                                onClick={handleDelete}
                                disabled={deleting}
                                className="text-sm font-semibold text-rose-600 hover:underline disabled:opacity-60"
                            >
                                {deleting ? "Deleting..." : "Delete quiz"}
                            </button>
                        ) : (
                            <span />
                        )}
                        <div className="flex gap-2">
                            <Button tone="instructor" type="button" variant="secondary" onClick={onClose} disabled={saving}>
                                Cancel
                            </Button>
                            <Button tone="instructor" type="submit" disabled={saving}>
                                {saving ? "Saving..." : "Save quiz"}
                            </Button>
                        </div>
                    </div>
                </form>
            )}
        </Modal>
    );
}

function timeAgo(dateString) {
    const minutes = Math.floor((Date.now() - new Date(dateString).getTime()) / 60000);
    if (minutes < 1) return "just now";
    if (minutes < 60) return `${minutes}m ago`;
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours}h ago`;
    return `${Math.floor(hours / 24)}d ago`;
}

/**
 * The instructor's view of a lesson's Q&A - reachable only from their own
 * course's curriculum, so (unlike the student-side CoursePlayer view) every
 * post here can be deleted: the backend's own owner-or-admin check is what
 * actually enforces that, this just doesn't bother hiding the button.
 */
function DiscussionModal({ target, onClose }) {
    const toast = useToast();
    const open = Boolean(target);
    const [questions, setQuestions] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [answerDrafts, setAnswerDrafts] = useState({});
    const [answering, setAnswering] = useState(null);

    const load = useCallback(() => {
        if (!target) return;
        setLoading(true);
        setError("");
        discussionsApi
            .listQuestions(target.lesson.id, { limit: 50 })
            .then((res) => setQuestions(res.data))
            .catch((err) => setError(apiErrorMessage(err)))
            .finally(() => setLoading(false));
    }, [target]);

    useEffect(() => {
        load();
    }, [load]);

    const postAnswer = async (questionId) => {
        const body = (answerDrafts[questionId] || "").trim();
        if (!body) return;
        setAnswering(questionId);
        try {
            await discussionsApi.createAnswer(questionId, body);
            setAnswerDrafts((d) => ({ ...d, [questionId]: "" }));
            load();
        } catch (err) {
            setError(apiErrorMessage(err));
        } finally {
            setAnswering(null);
        }
    };

    const removeQuestion = async (id) => {
        if (!confirm("Delete this question and all its answers?")) return;
        try {
            await discussionsApi.deleteQuestion(id);
            load();
        } catch (err) {
            toast.error(apiErrorMessage(err));
        }
    };

    const removeAnswer = async (id) => {
        if (!confirm("Delete this answer?")) return;
        try {
            await discussionsApi.deleteAnswer(id);
            load();
        } catch (err) {
            toast.error(apiErrorMessage(err));
        }
    };

    return (
        <Modal open={open} onClose={onClose} title={target ? `Q&A for "${target.lesson.title}"` : "Q&A"} maxWidth="max-w-2xl" tone="instructor">
            {error && <p className="mb-3 text-sm font-medium text-rose-600">{error}</p>}
            {loading ? (
                <p className="text-sm text-[#8a948b]">Loading...</p>
            ) : questions.length === 0 ? (
                <p className="text-sm text-[#8a948b]">No questions on this lesson yet.</p>
            ) : (
                <ul className="space-y-4">
                    {questions.map((question) => (
                        <li key={question.id} className="rounded-xl bg-[#f8faf7] p-4">
                            <div className="flex items-start justify-between gap-2">
                                <div>
                                    <p className="text-sm font-semibold text-[#344638]">{question.author_name}</p>
                                    <p className="text-xs text-[#8a948b]">{timeAgo(question.created_at)}</p>
                                </div>
                                <button onClick={() => removeQuestion(question.id)} className="text-xs text-rose-600 hover:underline">
                                    Delete
                                </button>
                            </div>
                            <p className="mt-1.5 text-sm text-[#4a564c]">{question.body}</p>

                            {question.answers?.length > 0 && (
                                <ul className="mt-3 space-y-2.5 border-l-2 border-[#dde6dc] pl-3">
                                    {question.answers.map((answer) => (
                                        <li key={answer.id}>
                                            <div className="flex items-start justify-between gap-2">
                                                <p className="text-xs font-semibold text-[#344638]">
                                                    {answer.author_name}
                                                    {answer.author_role !== "student" && (
                                                        <span className="ml-1.5 rounded-full bg-[#eaf2e8] px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-[#355f40]">
                                                            Instructor
                                                        </span>
                                                    )}
                                                </p>
                                                <button onClick={() => removeAnswer(answer.id)} className="text-xs text-rose-600 hover:underline">
                                                    Delete
                                                </button>
                                            </div>
                                            <p className="text-xs text-[#8a948b]">{timeAgo(answer.created_at)}</p>
                                            <p className="mt-1 text-sm text-[#4a564c]">{answer.body}</p>
                                        </li>
                                    ))}
                                </ul>
                            )}

                            <div className="mt-3 flex gap-2">
                                <input
                                    className="flex-1 rounded-xl border border-[#dbe3da] px-3 py-1.5 text-xs"
                                    placeholder="Write an answer..."
                                    value={answerDrafts[question.id] || ""}
                                    onChange={(e) => setAnswerDrafts((d) => ({ ...d, [question.id]: e.target.value }))}
                                    maxLength={2000}
                                />
                                <Button
                                    tone="instructor"
                                    type="button"
                                    variant="secondary"
                                    onClick={() => postAnswer(question.id)}
                                    disabled={answering === question.id || !(answerDrafts[question.id] || "").trim()}
                                    className="px-3 py-1.5 text-xs"
                                >
                                    {answering === question.id ? "Posting..." : "Reply"}
                                </Button>
                            </div>
                        </li>
                    ))}
                </ul>
            )}
        </Modal>
    );
}

function formatFileSize(bytes) {
    if (!bytes) return "";
    if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function ResourcesModal({ target, onClose, onChanged }) {
    const toast = useToast();
    const open = Boolean(target);
    const [resources, setResources] = useState([]);
    const [loading, setLoading] = useState(true);
    const [title, setTitle] = useState("");
    const [file, setFile] = useState(null);
    const [uploading, setUploading] = useState(false);
    const [error, setError] = useState("");

    const load = useCallback(() => {
        if (!target) return;
        setLoading(true);
        setError("");
        resourcesApi
            .listLessonResources(target.lesson.id)
            .then(setResources)
            .catch((err) => setError(apiErrorMessage(err)))
            .finally(() => setLoading(false));
    }, [target]);

    useEffect(() => {
        if (target) {
            setTitle("");
            setFile(null);
            load();
        }
    }, [target, load]);

    const upload = async (e) => {
        e.preventDefault();
        if (!file) return;
        setUploading(true);
        setError("");
        try {
            await resourcesApi.createLessonResource(target.lesson.id, { file, title: title.trim() });
            setTitle("");
            setFile(null);
            load();
            onChanged();
        } catch (err) {
            setError(apiErrorMessage(err));
        } finally {
            setUploading(false);
        }
    };

    const remove = async (id) => {
        try {
            await resourcesApi.deleteLessonResource(id);
            load();
            onChanged();
        } catch (err) {
            toast.error(apiErrorMessage(err));
        }
    };

    return (
        <Modal open={open} onClose={onClose} title={target ? `Resources for "${target.lesson.title}"` : "Resources"} maxWidth="max-w-lg" tone="instructor">
            {error && <p className="mb-3 text-sm font-medium text-rose-600">{error}</p>}
            {loading ? (
                <p className="text-sm text-[#8a948b]">Loading...</p>
            ) : resources.length === 0 ? (
                <p className="mb-4 text-sm text-[#8a948b]">No resources attached to this lesson yet.</p>
            ) : (
                <ul className="mb-4 space-y-2">
                    {resources.map((resource) => (
                        <li key={resource.id} className="flex items-center justify-between gap-2 rounded-xl bg-[#f8faf7] p-3">
                            <a href={resource.file_url} target="_blank" rel="noreferrer" className="flex min-w-0 items-center gap-1.5 truncate text-sm font-medium text-[#344638] hover:underline">
                                <Icon name="paperclip" className="h-3.5 w-3.5 shrink-0" />
                                {resource.title}
                            </a>
                            <div className="flex shrink-0 items-center gap-2">
                                {resource.file_size ? <span className="text-xs text-[#8a948b]">{formatFileSize(resource.file_size)}</span> : null}
                                <button onClick={() => remove(resource.id)} className="text-xs text-rose-600 hover:underline">
                                    Delete
                                </button>
                            </div>
                        </li>
                    ))}
                </ul>
            )}

            <form onSubmit={upload} className="border-t border-[#f0f2ef] pt-4">
                <FormField label="Title (optional)">
                    <input className={inputClass} value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Lecture slides" />
                </FormField>
                <FormField label="File">
                    <input type="file" accept=".pdf,.doc,.docx,.zip" onChange={(e) => setFile(e.target.files?.[0] || null)} />
                </FormField>
                <div className="flex justify-end">
                    <Button tone="instructor" type="submit" disabled={!file || uploading}>
                        {uploading ? "Uploading..." : "Add resource"}
                    </Button>
                </div>
            </form>
        </Modal>
    );
}
