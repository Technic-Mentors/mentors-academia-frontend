import { useEffect, useState } from "react";
import * as practiceQuizzesApi from "../../api/practiceQuizzes.js";
import * as categoriesApi from "../../api/categories.js";
import { listMyEnrollments } from "../../api/enrollments.js";
import { apiErrorMessage } from "../../api/client.js";
import { LoadingSpinner, ErrorState, EmptyState } from "../../components/Feedback.jsx";
import PageHeader from "../../components/PageHeader.jsx";
import Button from "../../components/Button.jsx";
import Icon from "../../components/Icon.jsx";

export default function Assessments() {
    const [kind, setKind] = useState("skill_assessment");
    const [categories, setCategories] = useState([]);
    const [myCourses, setMyCourses] = useState([]);
    const [categoryId, setCategoryId] = useState("");
    const [courseId, setCourseId] = useState("");
    const [quizzes, setQuizzes] = useState(null);
    const [error, setError] = useState("");
    const [activeQuizId, setActiveQuizId] = useState(null);

    useEffect(() => {
        categoriesApi.listCategories().then(setCategories).catch(() => {});
        listMyEnrollments({ limit: 100, status: "approved" }).then((r) => setMyCourses(r.data || [])).catch(() => {});
    }, []);

    useEffect(() => {
        setError("");
        practiceQuizzesApi
            .listPracticeQuizzes({ kind, categoryId: categoryId || undefined, courseId: courseId || undefined })
            .then(setQuizzes)
            .catch((err) => setError(apiErrorMessage(err)));
    }, [kind, categoryId, courseId]);

    if (activeQuizId) {
        return <TakeQuiz quizId={activeQuizId} onExit={() => setActiveQuizId(null)} />;
    }

    return (
        <div className="mx-auto max-w-4xl">
            <PageHeader title="Skill Assessments & Practice Tests" subtitle="Test yourself, see correct answers with explanations, and track your score history." />

            <div className="fade-up relative mb-6 grid items-center gap-6 overflow-hidden rounded-3xl border border-[#e7ece5] bg-gradient-to-br from-[#eef6ef] to-[#dff0e1] p-6 sm:p-8 md:grid-cols-[auto_1fr_auto]">
                <img src="/assets/illustrations/dashboard.png" alt="" className="mx-auto h-36 w-36 shrink-0 sm:h-40 sm:w-40" />
                <div className="min-w-0 text-center md:text-left">
                    <h2 className="text-xl font-bold text-[#1f2e22] sm:text-2xl">
                        Check Your <span className="text-[#355f40]">Knowledge</span>
                    </h2>
                    <p className="mt-2 max-w-md text-sm text-[#52664f] sm:text-base">
                        Unlimited attempts, instant explanations, and every past score saved so you can see yourself improve.
                    </p>
                </div>
                <div className="mx-auto shrink-0 rounded-2xl bg-white/90 px-6 py-4 text-center shadow-sm md:mx-0">
                    <span className="mx-auto grid h-10 w-10 place-items-center rounded-full bg-[#eaf2e8] text-[#355f40]"><Icon name="quiz" className="h-5 w-5" /></span>
                    <p className="mt-2 text-2xl font-bold text-[#1f2e22]">{quizzes?.length ?? 0}</p>
                    <p className="text-xs font-medium text-[#6b7a6d]">Available</p>
                </div>
            </div>

            <div className="mb-4 inline-flex gap-1 rounded-full border border-[#e7ece5] bg-[#f5f7f3] p-1">
                {[{ key: "skill_assessment", label: "Skill Assessments" }, { key: "practice_test", label: "Practice Tests" }].map((tab) => (
                    <button
                        key={tab.key}
                        onClick={() => {
                            setKind(tab.key);
                            setCategoryId("");
                            setCourseId("");
                        }}
                        className={`rounded-full px-4 py-1.5 text-sm font-semibold transition ${
                            kind === tab.key ? "bg-white text-[#344638] shadow-sm" : "text-[#8a948b] hover:text-[#52765b]"
                        }`}
                    >
                        {tab.label}
                    </button>
                ))}
            </div>

            <div className="mb-5">
                {kind === "skill_assessment" ? (
                    <select
                        value={categoryId}
                        onChange={(e) => setCategoryId(e.target.value)}
                        className="rounded-full border border-[#dbe3da] bg-white px-4 py-2 text-sm text-[#44546b] outline-none"
                    >
                        <option value="">All categories</option>
                        {categories.map((c) => (
                            <option key={c.id} value={c.id}>
                                {c.name}
                            </option>
                        ))}
                    </select>
                ) : (
                    <select
                        value={courseId}
                        onChange={(e) => setCourseId(e.target.value)}
                        className="rounded-full border border-[#dbe3da] bg-white px-4 py-2 text-sm text-[#44546b] outline-none"
                    >
                        <option value="">All my courses</option>
                        {myCourses.map((e) => (
                            <option key={e.course_id} value={e.course_id}>
                                {e.course_title}
                            </option>
                        ))}
                    </select>
                )}
            </div>

            {error && <ErrorState message={error} />}
            {!quizzes ? (
                <LoadingSpinner />
            ) : quizzes.length === 0 ? (
                <EmptyState
                    title={kind === "skill_assessment" ? "No skill assessments available yet" : "No practice tests available yet"}
                    subtitle="Check back later - new ones are added over time."
                />
            ) : (
                <div className="grid gap-3 sm:grid-cols-2">
                    {quizzes.map((quiz) => (
                        <button
                            key={quiz.id}
                            onClick={() => setActiveQuizId(quiz.id)}
                            className="rounded-2xl border border-[#e7ece5] bg-white p-4 text-left transition hover:-translate-y-0.5 hover:border-[#c7d6c6] hover:shadow-md"
                        >
                            <p className="font-semibold text-[#344638]">{quiz.title}</p>
                            {quiz.description && <p className="mt-1 text-xs text-[#8a948b]">{quiz.description}</p>}
                            <p className="mt-2 text-xs font-medium text-[#52765b]">
                                {quiz.question_count} question{quiz.question_count === 1 ? "" : "s"} · {quiz.category_name || quiz.course_title}
                            </p>
                        </button>
                    ))}
                </div>
            )}
        </div>
    );
}

function TakeQuiz({ quizId, onExit }) {
    const [quiz, setQuiz] = useState(null);
    const [error, setError] = useState("");
    const [answers, setAnswers] = useState({});
    const [result, setResult] = useState(null);
    const [submitting, setSubmitting] = useState(false);

    const load = () => {
        practiceQuizzesApi.getPracticeQuiz(quizId).then(setQuiz).catch((err) => setError(apiErrorMessage(err)));
    };

    useEffect(load, [quizId]);

    const submit = async (e) => {
        e.preventDefault();
        setSubmitting(true);
        try {
            const payload = Object.entries(answers).map(([questionId, optionId]) => ({ questionId: Number(questionId), optionId: Number(optionId) }));
            const res = await practiceQuizzesApi.submitPracticeAttempt(quizId, payload);
            setResult(res);
            load();
        } catch (err) {
            setError(apiErrorMessage(err));
        } finally {
            setSubmitting(false);
        }
    };

    const retake = () => {
        setResult(null);
        setAnswers({});
    };

    if (error) return <ErrorState message={error} />;
    if (!quiz) return <LoadingSpinner />;

    return (
        <div className="mx-auto max-w-3xl">
            <button onClick={onExit} className="mb-4 text-sm font-semibold text-[#52765b] hover:underline">
                ← Back to list
            </button>
            <h2 className="text-xl font-bold text-[#1f2e22]">{quiz.title}</h2>
            {quiz.description && <p className="mt-1 text-sm text-[#7a867c]">{quiz.description}</p>}

            {result && (
                <div className="mt-5 rounded-2xl border border-[#e7ece5] bg-[#f8faf7] p-5">
                    <div className="flex items-center gap-3">
                        <Icon name={result.score >= 70 ? "trophy" : "checkCircle"} className="h-6 w-6 text-[#355f40]" />
                        <p className="text-lg font-bold text-[#1f2e22]">Score: {result.score}%</p>
                    </div>
                    <Button tone="student" variant="secondary" onClick={retake} className="mt-3 px-4 py-2 text-xs">
                        Retake
                    </Button>
                </div>
            )}

            <form onSubmit={submit} className="mt-5 space-y-4">
                {quiz.questions.map((question, qi) => {
                    const questionResult = result?.results.find((r) => r.questionId === question.id);
                    return (
                        <div key={question.id} className="rounded-2xl border border-[#e7ece5] bg-white p-4">
                            <p className="font-semibold text-[#344638]">
                                {qi + 1}. {question.question_text}
                            </p>
                            <div className="mt-3 space-y-2">
                                {question.options.map((option) => {
                                    const isSelected = answers[question.id] === option.id || questionResult?.selectedOptionId === option.id;
                                    const isCorrectOption = questionResult && questionResult.correctOptionId === option.id;
                                    return (
                                        <label
                                            key={option.id}
                                            className={`flex items-center gap-2 rounded-xl border px-3 py-2 text-sm ${
                                                questionResult
                                                    ? isCorrectOption
                                                        ? "border-emerald-300 bg-emerald-50"
                                                        : isSelected
                                                        ? "border-rose-300 bg-rose-50"
                                                        : "border-[#e7ece5]"
                                                    : isSelected
                                                    ? "border-[#9ab59b] bg-[#f4f8f2]"
                                                    : "border-[#e7ece5]"
                                            }`}
                                        >
                                            <input
                                                type="radio"
                                                name={`q-${question.id}`}
                                                disabled={Boolean(result)}
                                                checked={isSelected}
                                                onChange={() => setAnswers((a) => ({ ...a, [question.id]: option.id }))}
                                            />
                                            {option.option_text}
                                        </label>
                                    );
                                })}
                            </div>
                            {questionResult?.explanation && (
                                <p className="mt-2 rounded-xl bg-[#f8faf7] p-2.5 text-xs text-[#52765b]">{questionResult.explanation}</p>
                            )}
                        </div>
                    );
                })}

                {!result && (
                    <Button tone="student" type="submit" disabled={submitting || Object.keys(answers).length < quiz.questions.length}>
                        {submitting ? "Submitting..." : "Submit"}
                    </Button>
                )}
            </form>

            {quiz.attempts?.length > 0 && (
                <div className="mt-6">
                    <h3 className="text-sm font-bold uppercase tracking-wide text-[#8a948b]">Your attempt history</h3>
                    <ul className="mt-2 space-y-1.5">
                        {quiz.attempts.map((attempt) => (
                            <li key={attempt.id} className="flex items-center justify-between rounded-xl bg-[#f8faf7] px-3 py-2 text-sm">
                                <span className="text-[#44546b]">{new Date(attempt.submitted_at).toLocaleString()}</span>
                                <span className="font-semibold text-[#355f40]">{attempt.score}%</span>
                            </li>
                        ))}
                    </ul>
                </div>
            )}
        </div>
    );
}
