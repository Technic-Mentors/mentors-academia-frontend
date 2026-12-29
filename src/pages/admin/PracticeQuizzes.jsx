import { useEffect, useState } from "react";
import * as practiceQuizzesApi from "../../api/practiceQuizzes.js";
import * as categoriesApi from "../../api/categories.js";
import { listCoursesForAdmin } from "../../api/courses.js";
import { apiErrorMessage } from "../../api/client.js";
import { useToast } from "../../context/ToastContext.jsx";
import { LoadingSpinner, EmptyState } from "../../components/Feedback.jsx";
import Breadcrumbs from "../../components/Breadcrumbs.jsx";
import Button from "../../components/Button.jsx";
import Modal from "../../components/Modal.jsx";
import ConfirmDialog from "../../components/ConfirmDialog.jsx";
import FormField, { adminInputClass } from "../../components/FormField.jsx";
import ActionMenu, { ActionMenuItem } from "../../components/ActionMenu.jsx";
import StatCard from "../../components/StatCard.jsx";
import Icon from "../../components/Icon.jsx";

export default function AdminPracticeQuizzes() {
    const toast = useToast();
    const [kind, setKind] = useState("skill_assessment");
    const [quizzes, setQuizzes] = useState(null);
    const [counts, setCounts] = useState(null);
    const [modalOpen, setModalOpen] = useState(false);
    const [deleteTarget, setDeleteTarget] = useState(null);
    const [deleting, setDeleting] = useState(false);

    const load = () => {
        setQuizzes(null);
        practiceQuizzesApi.listPracticeQuizzes({ kind }).then(setQuizzes).catch((err) => toast.error(apiErrorMessage(err)));
        loadCounts();
    };
    const loadCounts = () => {
        Promise.all([
            practiceQuizzesApi.listPracticeQuizzes({ kind: "skill_assessment" }).then((r) => r.length),
            practiceQuizzesApi.listPracticeQuizzes({ kind: "practice_test" }).then((r) => r.length)
        ])
            .then(([skillAssessments, practiceTests]) => setCounts({ skillAssessments, practiceTests }))
            .catch(() => {});
    };

    useEffect(load, [kind]);

    const confirmDelete = async () => {
        setDeleting(true);
        try {
            await practiceQuizzesApi.deletePracticeQuiz(deleteTarget.id);
            setDeleteTarget(null);
            load();
        } catch (err) {
            toast.error(apiErrorMessage(err));
        } finally {
            setDeleting(false);
        }
    };

    return (
        <div>
            <Breadcrumbs items={[{ label: "Dashboard", to: "/admin" }, { label: "Assessments & Practice Tests" }]} />
            <div className="mb-4">
                <h2 className="text-lg font-bold text-[#1f2b47]">Assessments & Practice Tests</h2>
                <p className="mt-0.5 text-xs text-[#6b7589]">Author standalone quizzes students can take outside any one lesson.</p>
            </div>

            {counts && (
                <div className="mb-4 grid grid-cols-2 gap-3 sm:max-w-xs">
                    <StatCard label="Skill assessments" value={counts.skillAssessments} icon={<Icon name="quiz" />} color="blue" />
                    <StatCard label="Practice tests" value={counts.practiceTests} icon={<Icon name="quiz" />} color="purple" />
                </div>
            )}

            <div className="mb-4 flex justify-end">
                <Button tone="admin" onClick={() => setModalOpen(true)}>
                    + Create
                </Button>
            </div>

            <div className="mb-4 inline-flex gap-1 rounded-full border border-[#e4e7ec] bg-[#f6f7fa] p-1">
                {[{ key: "skill_assessment", label: "Skill Assessments" }, { key: "practice_test", label: "Practice Tests" }].map((tab) => (
                    <button
                        key={tab.key}
                        onClick={() => setKind(tab.key)}
                        className={`rounded-full px-4 py-1.5 text-sm font-semibold transition ${
                            kind === tab.key ? "bg-white text-[#1f2b47] shadow-sm" : "text-[#8a94a6]"
                        }`}
                    >
                        {tab.label}
                    </button>
                ))}
            </div>

            {!quizzes ? (
                <LoadingSpinner />
            ) : quizzes.length === 0 ? (
                <EmptyState title="None created yet" subtitle="Click + Create to add one." />
            ) : (
                <div className="overflow-hidden rounded-xl border border-[#e9ebf1] bg-white">
                    {quizzes.map((quiz) => (
                        <div key={quiz.id} className="flex items-center justify-between gap-3 border-b border-[#f0f1f5] p-4 last:border-0">
                            <div className="min-w-0">
                                <p className="truncate font-semibold text-[#2c3752]">{quiz.title}</p>
                                <p className="text-xs text-[#8a94a6]">
                                    {quiz.question_count} questions · {quiz.category_name || quiz.course_title || "—"}
                                </p>
                            </div>
                            <ActionMenu tone="admin">
                                <ActionMenuItem danger onClick={() => setDeleteTarget(quiz)}>
                                    Delete
                                </ActionMenuItem>
                            </ActionMenu>
                        </div>
                    ))}
                </div>
            )}

            <CreateModal open={modalOpen} defaultKind={kind} onClose={() => setModalOpen(false)} onSaved={() => { setModalOpen(false); load(); }} />

            <ConfirmDialog
                tone="admin"
                open={Boolean(deleteTarget)}
                onClose={() => setDeleteTarget(null)}
                onConfirm={confirmDelete}
                busy={deleting}
                title="Delete this quiz?"
                description={deleteTarget ? `"${deleteTarget.title}" and all student attempts will be deleted.` : ""}
                confirmLabel="Delete"
            />
        </div>
    );
}

const emptyQuestion = () => ({ text: "", options: [{ text: "", isCorrect: true, explanation: "" }, { text: "", isCorrect: false, explanation: "" }] });

function CreateModal({ open, defaultKind, onClose, onSaved }) {
    const toast = useToast();
    const [kind, setKind] = useState(defaultKind);
    const [categories, setCategories] = useState([]);
    const [courses, setCourses] = useState([]);
    const [categoryId, setCategoryId] = useState("");
    const [courseId, setCourseId] = useState("");
    const [title, setTitle] = useState("");
    const [description, setDescription] = useState("");
    const [questions, setQuestions] = useState([emptyQuestion()]);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");

    useEffect(() => {
        if (!open) return;
        setKind(defaultKind);
        setCategoryId("");
        setCourseId("");
        setTitle("");
        setDescription("");
        setQuestions([emptyQuestion()]);
        setError("");
        categoriesApi.listCategories().then(setCategories).catch(() => {});
        listCoursesForAdmin({ status: "published", limit: 100 }).then((r) => setCourses(r.data || [])).catch(() => {});
    }, [open, defaultKind]);

    const updateQuestion = (qi, patch) => setQuestions((qs) => qs.map((q, i) => (i === qi ? { ...q, ...patch } : q)));
    const updateOption = (qi, oi, patch) =>
        setQuestions((qs) => qs.map((q, i) => (i === qi ? { ...q, options: q.options.map((o, j) => (j === oi ? { ...o, ...patch } : o)) } : q)));
    const setCorrect = (qi, oi) =>
        setQuestions((qs) => qs.map((q, i) => (i === qi ? { ...q, options: q.options.map((o, j) => ({ ...o, isCorrect: j === oi })) } : q)));
    const addQuestion = () => setQuestions((qs) => [...qs, emptyQuestion()]);
    const removeQuestion = (qi) => setQuestions((qs) => qs.filter((_, i) => i !== qi));

    const submit = async (e) => {
        e.preventDefault();
        setSaving(true);
        setError("");
        try {
            await practiceQuizzesApi.createPracticeQuiz({
                kind,
                categoryId: kind === "skill_assessment" ? categoryId : undefined,
                courseId: kind === "practice_test" ? courseId : undefined,
                title: title.trim(),
                description: description.trim() || undefined,
                questions
            });
            toast.success("Created");
            onSaved();
        } catch (err) {
            setError(apiErrorMessage(err));
        } finally {
            setSaving(false);
        }
    };

    return (
        <Modal open={open} onClose={onClose} title="Create assessment / practice test" maxWidth="max-w-2xl">
            <form onSubmit={submit}>
                {error && <p className="mb-3 text-sm font-medium text-rose-600">{error}</p>}
                <div className="grid gap-3 sm:grid-cols-2">
                    <FormField label="Type">
                        <select className={adminInputClass} value={kind} onChange={(e) => setKind(e.target.value)}>
                            <option value="skill_assessment">Skill Assessment (by category)</option>
                            <option value="practice_test">Practice Test (by course)</option>
                        </select>
                    </FormField>
                    {kind === "skill_assessment" ? (
                        <FormField label="Category">
                            <select className={adminInputClass} value={categoryId} onChange={(e) => setCategoryId(e.target.value)} required>
                                <option value="">Select category</option>
                                {categories.map((c) => (
                                    <option key={c.id} value={c.id}>
                                        {c.name}
                                    </option>
                                ))}
                            </select>
                        </FormField>
                    ) : (
                        <FormField label="Course">
                            <select className={adminInputClass} value={courseId} onChange={(e) => setCourseId(e.target.value)} required>
                                <option value="">Select course</option>
                                {courses.map((c) => (
                                    <option key={c.id} value={c.id}>
                                        {c.title}
                                    </option>
                                ))}
                            </select>
                        </FormField>
                    )}
                </div>
                <FormField label="Title">
                    <input className={adminInputClass} value={title} onChange={(e) => setTitle(e.target.value)} required autoFocus />
                </FormField>
                <FormField label="Description (optional)">
                    <textarea className={adminInputClass} rows={2} value={description} onChange={(e) => setDescription(e.target.value)} />
                </FormField>

                <div className="mt-2 max-h-[40vh] space-y-4 overflow-y-auto pr-1">
                    {questions.map((question, qi) => (
                        <div key={qi} className="rounded-2xl border border-[#e4e7ec] bg-[#f8f9fb] p-4">
                            <div className="flex items-start gap-2">
                                <input
                                    className={`${adminInputClass} flex-1`}
                                    placeholder={`Question ${qi + 1}`}
                                    value={question.text}
                                    onChange={(e) => updateQuestion(qi, { text: e.target.value })}
                                    required
                                />
                                {questions.length > 1 && (
                                    <button type="button" onClick={() => removeQuestion(qi)} className="shrink-0 rounded-full px-3 py-2 text-xs font-semibold text-rose-600 hover:bg-rose-50">
                                        Remove
                                    </button>
                                )}
                            </div>
                            <div className="mt-3 space-y-2">
                                {question.options.map((option, oi) => (
                                    <div key={oi} className="flex items-center gap-2">
                                        <input type="radio" name={`correct-${qi}`} checked={option.isCorrect} onChange={() => setCorrect(qi, oi)} title="Mark as the correct answer" />
                                        <input
                                            className={`${adminInputClass} flex-1`}
                                            placeholder={`Option ${oi + 1}`}
                                            value={option.text}
                                            onChange={(e) => updateOption(qi, oi, { text: e.target.value })}
                                            required
                                        />
                                    </div>
                                ))}
                                <input
                                    className={`${adminInputClass} text-xs`}
                                    placeholder="Explanation shown after submitting (optional, for the correct option)"
                                    value={question.options.find((o) => o.isCorrect)?.explanation || ""}
                                    onChange={(e) => {
                                        const correctIndex = question.options.findIndex((o) => o.isCorrect);
                                        updateOption(qi, correctIndex, { explanation: e.target.value });
                                    }}
                                />
                            </div>
                        </div>
                    ))}
                </div>
                <button type="button" onClick={addQuestion} className="mt-3 text-sm font-semibold text-[#F69133] hover:underline">
                    + Add question
                </button>

                <div className="mt-6 flex justify-end gap-2">
                    <Button tone="admin" type="button" variant="secondary" onClick={onClose} disabled={saving}>
                        Cancel
                    </Button>
                    <Button tone="admin" type="submit" disabled={saving}>
                        {saving ? "Saving..." : "Create"}
                    </Button>
                </div>
            </form>
        </Modal>
    );
}
