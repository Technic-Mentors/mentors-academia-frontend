import { useEffect, useState, useCallback } from "react";
import { useParams } from "react-router-dom";
import { getEnrollmentProgress, completeLesson, trackTime } from "../../api/enrollments.js";
import * as quizzesApi from "../../api/quizzes.js";
import * as discussionsApi from "../../api/discussions.js";
import * as tasksApi from "../../api/tasks.js";
import * as peerReviewsApi from "../../api/peerReviews.js";
import { useAuth } from "../../context/AuthContext.jsx";
import { useToast } from "../../context/ToastContext.jsx";
import { LoadingSpinner, ErrorState } from "../../components/Feedback.jsx";
import { apiErrorMessage } from "../../api/client.js";
import { getYoutubeEmbedUrl } from "../../utils/youtube.js";
import Button from "../../components/Button.jsx";

export default function CoursePlayer() {
    const toast = useToast();
    const { enrollmentId } = useParams();
    const [progress, setProgress] = useState(null);
    const [error, setError] = useState(null);
    const [activeLessonId, setActiveLessonId] = useState(null);
    const [completing, setCompleting] = useState(false);
    const [activeTab, setActiveTab] = useState("lessons");
    const [justCompleted, setJustCompleted] = useState(null);

    const load = useCallback(() => {
        getEnrollmentProgress(enrollmentId)
            .then((data) => {
                setProgress(data);
                setActiveLessonId((current) => current ?? (data.lessons.find((l) => l.status !== "completed") || data.lessons[0])?.lesson_id ?? null);
            })
            .catch((err) => setError(apiErrorMessage(err)));
    }, [enrollmentId]);

    useEffect(() => {
        load();
    }, [load]);

    // Credits study time toward the course's duration requirement (if it has
    // one) while this page is open and visible - roughly once a minute, to
    // match the backend's own rate limit.
    useEffect(() => {
        const ping = () => {
            if (document.visibilityState !== "visible") return;
            trackTime(enrollmentId)
                .then(load)
                .catch(() => {});
        };
        const interval = setInterval(ping, 60000);
        return () => clearInterval(interval);
    }, [enrollmentId, load]);

    const markComplete = async (lessonId, lessonTitle) => {
        setCompleting(true);
        try {
            await completeLesson(lessonId);
            load();
            setJustCompleted(lessonTitle);
            setTimeout(() => setJustCompleted(null), 4000);
        } catch (err) {
            toast.error(apiErrorMessage(err));
        } finally {
            setCompleting(false);
        }
    };

    if (error) return <ErrorState message={error} />;
    if (!progress) return <LoadingSpinner />;

    const byModule = groupByModule(progress.lessons);
    const activeLesson = progress.lessons.find((l) => l.lesson_id === activeLessonId) || progress.lessons[0];
    const embedUrl = activeLesson ? getYoutubeEmbedUrl(activeLesson.video_url) : null;
    const activeIndex = progress.lessons.findIndex((l) => l.lesson_id === activeLesson?.lesson_id);
    const nextLesson = activeIndex >= 0 ? progress.lessons[activeIndex + 1] : null;

    return (
        <div className="w-full">
            <div className="fade-up relative mb-6 overflow-hidden rounded-3xl border border-[#d8e8da] bg-gradient-to-br from-[#eaf6ec] to-[#dcefe0] p-6 sm:p-8">
                <div className="grid gap-6 lg:grid-cols-[1fr_auto] lg:items-center">
                    <div className="min-w-0">
                        <h1 className="text-2xl font-bold text-[#1f2e22] sm:text-3xl">{progress.course?.title || "Your course"}</h1>
                        {progress.course?.description && (
                            <p className="mt-1.5 max-w-xl text-sm text-[#52664f] sm:text-base">{progress.course.description}</p>
                        )}

                        <div className="mt-5 flex max-w-md items-center gap-3">
                            <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-white/70">
                                <div
                                    className="h-full rounded-full bg-[#355f40] transition-all duration-500"
                                    style={{ width: `${progress.percentComplete}%` }}
                                />
                            </div>
                            <span className="shrink-0 text-sm font-bold text-[#1f2e22]">{progress.percentComplete}%</span>
                        </div>

                        <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm font-medium text-[#344638]">
                            <span className="flex items-center gap-1.5">
                                <span className="grid h-5 w-5 place-items-center rounded-full bg-[#355f40] text-[9px] text-white">▶</span>
                                {progress.lessons.length} Lessons
                            </span>
                            {progress.requiredMinutes != null && (
                                <span className="flex items-center gap-1.5">
                                    <span className="grid h-5 w-5 place-items-center rounded-full bg-white text-[10px]">🕐</span>
                                    {formatMinutes(progress.timeSpentMinutes)} / {formatMinutes(progress.requiredMinutes)}
                                </span>
                            )}
                            <span className="flex items-center gap-1.5 capitalize">
                                <span className="grid h-5 w-5 place-items-center rounded-full bg-white text-[10px]">🏆</span>
                                {progress.course?.level || "All levels"}
                            </span>
                        </div>

                        {progress.requiredMinutes != null && progress.percentComplete === 100 && progress.timeSpentMinutes < progress.requiredMinutes && (
                            <p className="mt-3 text-xs text-[#52664f]">
                                Keep this page open to log study time - your certificate is issued once you reach the required time.
                            </p>
                        )}
                    </div>

                    <img
                        src="/assets/illustrations/course-learning.png"
                        alt=""
                        className="hero-float mx-auto w-full max-w-[220px] object-contain sm:max-w-[280px] lg:max-w-[340px]"
                    />
                </div>
            </div>

            <div className="mb-5 flex gap-2 border-b border-[#e7ece5]">
                {[{ key: "lessons", label: "Lessons" }, { key: "tasks", label: "Tasks" }].map((tab) => (
                    <button
                        key={tab.key}
                        onClick={() => setActiveTab(tab.key)}
                        className={`border-b-2 px-3 pb-2.5 text-sm font-semibold transition ${
                            activeTab === tab.key ? "border-[#52765b] text-[#344638]" : "border-transparent text-[#8a948b] hover:text-[#52765b]"
                        }`}
                    >
                        {tab.label}
                    </button>
                ))}
            </div>

            {activeTab === "tasks" ? (
                <CourseTasksPanel courseId={progress.enrollment.course_id} />
            ) : (
            <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
                <div>
                    <div className="overflow-hidden rounded-2xl border border-[#e7ece5] bg-black">
                        {embedUrl ? (
                            <div className="aspect-video">
                                <iframe
                                    key={embedUrl}
                                    src={embedUrl}
                                    title={activeLesson.title}
                                    className="h-full w-full"
                                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                                    allowFullScreen
                                />
                            </div>
                        ) : activeLesson?.video_url ? (
                            <video key={activeLesson.video_url} controls className="aspect-video w-full bg-black" src={activeLesson.video_url} />
                        ) : (
                            <div className="grid aspect-video place-items-center bg-[#f5f7f3] text-sm text-[#8a948b]">No video for this lesson yet</div>
                        )}
                    </div>
                    {activeLesson && (
                        <div className="mt-4 rounded-2xl border border-[#e7ece5] bg-white p-5">
                            <div className="flex flex-wrap items-center justify-between gap-3">
                                <h3 className="font-semibold text-[#344638]">{activeLesson.title}</h3>
                                {activeLesson.status !== "completed" && (
                                    <Button tone="student"
                                        onClick={() => markComplete(activeLesson.lesson_id, activeLesson.title)}
                                        disabled={completing}
                                        className="px-4 py-1.5 text-xs"
                                    >
                                        {completing ? "Saving..." : "Mark complete"}
                                    </Button>
                                )}
                            </div>
                            {activeLesson.description && <p className="mt-2 text-sm leading-6 text-[#62706b]">{activeLesson.description}</p>}
                        </div>
                    )}

                    {justCompleted && (
                        <div className="celebrate-pop mt-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#f3e4bd] bg-[#fdf6e9] p-4">
                            <div className="flex min-w-0 items-center gap-3">
                                <span className="text-2xl">🏆</span>
                                <div className="min-w-0">
                                    <p className="font-semibold text-[#5a4a1f]">Great Job!</p>
                                    <p className="truncate text-xs text-[#8a7b4a]">You marked "{justCompleted}" complete.</p>
                                </div>
                            </div>
                            {nextLesson ? (
                                <Button tone="student" onClick={() => setActiveLessonId(nextLesson.lesson_id)} className="shrink-0 px-4 py-1.5 text-xs">
                                    Continue
                                </Button>
                            ) : (
                                <span className="shrink-0 text-xs font-semibold text-[#8a7b4a]">🎉 Course complete!</span>
                            )}
                        </div>
                    )}

                    {activeLesson?.status === "completed" && nextLesson && (
                        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-dashed border-[#c7d6c6] bg-[#f8faf7] p-4">
                            <div className="min-w-0">
                                <p className="text-[10px] font-bold uppercase tracking-wide text-[#8a948b]">Up next</p>
                                <p className="mt-0.5 truncate text-sm font-semibold text-[#344638]">{nextLesson.title}</p>
                            </div>
                            <Button tone="student" onClick={() => setActiveLessonId(nextLesson.lesson_id)} className="shrink-0 px-4 py-1.5 text-xs">
                                Continue →
                            </Button>
                        </div>
                    )}

                    {activeLesson?.has_quiz && <LessonQuiz key={activeLesson.lesson_id} lessonId={activeLesson.lesson_id} />}
                    {activeLesson && <LessonDiscussion key={activeLesson.lesson_id} lessonId={activeLesson.lesson_id} />}
                </div>

                <div className="space-y-4">
                    {Object.entries(byModule).map(([moduleId, lessons]) => (
                        <div key={moduleId} className="rounded-2xl border border-[#e7ece5] bg-white p-3">
                            <ul className="space-y-1">
                                {lessons.map((lesson, idx) => {
                                    const isActive = lesson.lesson_id === activeLesson?.lesson_id;
                                    const isDone = lesson.status === "completed";
                                    return (
                                        <li key={lesson.lesson_id}>
                                            <button
                                                onClick={() => setActiveLessonId(lesson.lesson_id)}
                                                className={`flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-sm font-semibold transition ${
                                                    isActive ? "bg-[#2541a8] text-white" : "text-[#4a564c] hover:bg-[#f5f8f3]"
                                                }`}
                                            >
                                                <span
                                                    className={`grid h-6 w-6 shrink-0 place-items-center rounded-full text-[11px] font-bold transition ${
                                                        isDone
                                                            ? "bg-[#52765b] text-white"
                                                            : isActive
                                                            ? "bg-white text-[#2541a8]"
                                                            : "bg-[#eef2ed] text-[#6b7a6d]"
                                                    }`}
                                                >
                                                    {isDone ? "✓" : idx + 1}
                                                </span>
                                                <span className={`min-w-0 flex-1 truncate ${isDone && !isActive ? "text-[#9aa49b]" : ""}`}>
                                                    {lesson.title}
                                                    {lesson.has_quiz && <span className="ml-1.5 text-xs text-[#8a948b]" title="Has a quiz">📝</span>}
                                                </span>
                                            </button>
                                        </li>
                                    );
                                })}
                            </ul>
                        </div>
                    ))}
                </div>
            </div>
            )}
        </div>
    );
}

function formatMinutes(minutes) {
    const total = Math.max(0, Math.round(minutes || 0));
    const hours = Math.floor(total / 60);
    const mins = total % 60;
    if (hours === 0) return `${mins}m`;
    return mins === 0 ? `${hours}h` : `${hours}h ${mins}m`;
}

function groupByModule(lessons) {
    return lessons.reduce((acc, lesson) => {
        (acc[lesson.module_id] = acc[lesson.module_id] || []).push(lesson);
        return acc;
    }, {});
}

function LessonQuiz({ lessonId }) {
    const [quiz, setQuiz] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [answers, setAnswers] = useState({});
    const [result, setResult] = useState(null);
    const [submitting, setSubmitting] = useState(false);

    const load = useCallback(() => {
        setLoading(true);
        setError("");
        setResult(null);
        setAnswers({});
        quizzesApi
            .getQuizForLesson(lessonId)
            .then(setQuiz)
            .catch((err) => setError(apiErrorMessage(err)))
            .finally(() => setLoading(false));
    }, [lessonId]);

    useEffect(() => {
        load();
    }, [load]);

    const submit = async () => {
        setSubmitting(true);
        setError("");
        try {
            const answerList = Object.entries(answers).map(([questionId, optionId]) => ({ questionId, optionId }));
            const res = await quizzesApi.submitQuizAttempt(lessonId, answerList);
            setResult(res);
        } catch (err) {
            setError(apiErrorMessage(err));
        } finally {
            setSubmitting(false);
        }
    };

    if (loading || !quiz) return null;

    const allAnswered = quiz.questions.every((q) => answers[q.id] !== undefined);

    return (
        <div className="mt-4 rounded-2xl border border-[#e7ece5] bg-white p-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <h3 className="font-semibold text-[#344638]">{quiz.title}</h3>
                {quiz.passed && !result && (
                    <span className="rounded-full bg-[#eaf2e8] px-3 py-1 text-xs font-semibold text-[#355f40]">
                        Passed ✓ ({quiz.myBestScore}%)
                    </span>
                )}
            </div>
            {error && <p className="mt-2 text-sm font-medium text-rose-600">{error}</p>}

            {result ? (
                <div className="mt-4">
                    <div className="flex items-center gap-4">
                        <div
                            className="badge-pop relative grid h-20 w-20 shrink-0 place-items-center rounded-full"
                            style={{ background: `conic-gradient(${result.passed ? "#355f40" : "#e11d48"} ${result.score * 3.6}deg, #eef2ed 0deg)` }}
                        >
                            <div className="grid h-[4.1rem] w-[4.1rem] place-items-center rounded-full bg-white text-base font-bold text-[#344638]">
                                {result.score}%
                            </div>
                        </div>
                        <div>
                            <p className={`text-sm font-bold ${result.passed ? "text-[#355f40]" : "text-rose-600"}`}>
                                {result.passed ? "🎉 You passed!" : "Not quite there yet"}
                            </p>
                            <p className="mt-0.5 text-xs text-[#8a948b]">Passing score: {result.passingScore}%</p>
                        </div>
                    </div>
                    <div className="mt-4 space-y-4">
                        {quiz.questions.map((question) => {
                            const questionResult = result.results.find((r) => r.questionId === question.id);
                            return (
                                <div key={question.id} className="text-sm">
                                    <p className="font-medium text-[#344638]">{question.question_text}</p>
                                    <ul className="mt-1.5 space-y-1">
                                        {question.options.map((option) => {
                                            const isSelected = questionResult?.selectedOptionId === option.id;
                                            const isCorrect = questionResult?.correctOptionId === option.id;
                                            return (
                                                <li
                                                    key={option.id}
                                                    className={`rounded-lg px-2.5 py-1.5 ${
                                                        isCorrect
                                                            ? "bg-[#eaf2e8] text-[#355f40]"
                                                            : isSelected
                                                            ? "bg-rose-50 text-rose-600"
                                                            : "text-[#718078]"
                                                    }`}
                                                >
                                                    {option.option_text} {isCorrect ? "✓" : isSelected ? "✗" : ""}
                                                </li>
                                            );
                                        })}
                                    </ul>
                                </div>
                            );
                        })}
                    </div>
                    <button onClick={load} className="mt-4 text-xs font-semibold text-[#52765b] hover:underline">
                        Retake quiz
                    </button>
                </div>
            ) : (
                <div className="mt-4">
                    <div className="mb-1 flex items-center justify-between text-xs font-semibold text-[#52765b]">
                        <span>Your progress</span>
                        <span>{Object.keys(answers).length} of {quiz.questions.length} answered</span>
                    </div>
                    <div className="mb-4 h-1.5 w-full overflow-hidden rounded-full bg-[#eef2ed]">
                        <div
                            className="h-full rounded-full bg-[#52765b] transition-all duration-300"
                            style={{ width: `${(Object.keys(answers).length / quiz.questions.length) * 100}%` }}
                        />
                    </div>
                    <div className="space-y-4">
                        {quiz.questions.map((question, qIndex) => (
                            <div key={question.id}>
                                <p className="text-sm font-medium text-[#344638]">
                                    <span className="mr-1.5 text-[#8a948b]">{qIndex + 1}.</span>
                                    {question.question_text}
                                </p>
                                <div className="mt-2 space-y-1.5">
                                    {question.options.map((option) => {
                                        const checked = answers[question.id] === option.id;
                                        return (
                                            <label
                                                key={option.id}
                                                className={`flex cursor-pointer items-center gap-2 rounded-xl border px-3 py-2 text-sm transition ${
                                                    checked ? "border-[#9ab59b] bg-[#eaf2e8] text-[#355f40]" : "border-[#e7ece5] text-[#4a564c] hover:border-[#c7d6c6]"
                                                }`}
                                            >
                                                <input
                                                    type="radio"
                                                    name={`question-${question.id}`}
                                                    checked={checked}
                                                    onChange={() => setAnswers((a) => ({ ...a, [question.id]: option.id }))}
                                                />
                                                {option.option_text}
                                            </label>
                                        );
                                    })}
                                </div>
                            </div>
                        ))}
                    </div>
                    <Button tone="student" onClick={submit} disabled={!allAnswered || submitting} className="mt-4 px-4 py-1.5 text-xs">
                        {submitting ? "Submitting..." : "Submit quiz"}
                    </Button>
                </div>
            )}
        </div>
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

function LessonDiscussion({ lessonId }) {
    const { user } = useAuth();
    const toast = useToast();
    const [questions, setQuestions] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [newQuestion, setNewQuestion] = useState("");
    const [posting, setPosting] = useState(false);
    const [answerDrafts, setAnswerDrafts] = useState({});
    const [answering, setAnswering] = useState(null);

    const load = useCallback(() => {
        setLoading(true);
        discussionsApi
            .listQuestions(lessonId, { limit: 50 })
            .then((res) => setQuestions(res.data))
            .catch((err) => setError(apiErrorMessage(err)))
            .finally(() => setLoading(false));
    }, [lessonId]);

    useEffect(() => {
        load();
    }, [load]);

    const askQuestion = async (e) => {
        e.preventDefault();
        if (!newQuestion.trim()) return;
        setPosting(true);
        setError("");
        try {
            await discussionsApi.createQuestion(lessonId, newQuestion.trim());
            setNewQuestion("");
            load();
        } catch (err) {
            setError(apiErrorMessage(err));
        } finally {
            setPosting(false);
        }
    };

    const postAnswer = async (questionId) => {
        const body = (answerDrafts[questionId] || "").trim();
        if (!body) return;
        setAnswering(questionId);
        setError("");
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
        <div className="mt-4 rounded-2xl border border-[#e7ece5] bg-white p-5">
            <h3 className="font-semibold text-[#344638]">Questions & answers</h3>
            {error && <p className="mt-2 text-sm font-medium text-rose-600">{error}</p>}

            <form onSubmit={askQuestion} className="mt-3 flex gap-2">
                <input
                    className="flex-1 rounded-xl border border-[#dbe3da] px-3 py-2 text-sm"
                    placeholder="Ask a question about this lesson..."
                    value={newQuestion}
                    onChange={(e) => setNewQuestion(e.target.value)}
                    maxLength={2000}
                />
                <Button tone="student" type="submit" disabled={posting || !newQuestion.trim()} className="px-4 py-2 text-xs">
                    {posting ? "Posting..." : "Ask"}
                </Button>
            </form>

            {loading ? (
                <p className="mt-4 text-sm text-[#8a948b]">Loading...</p>
            ) : questions.length === 0 ? (
                <p className="mt-4 text-sm text-[#8a948b]">No questions yet - be the first to ask.</p>
            ) : (
                <ul className="mt-4 space-y-4">
                    {questions.map((question) => (
                        <li key={question.id} className="rounded-xl bg-[#f8faf7] p-4">
                            <div className="flex items-start justify-between gap-2">
                                <div>
                                    <p className="text-sm font-semibold text-[#344638]">{question.author_name}</p>
                                    <p className="text-xs text-[#8a948b]">{timeAgo(question.created_at)}</p>
                                </div>
                                {question.author_id === user?.id && (
                                    <button onClick={() => removeQuestion(question.id)} className="text-xs text-rose-600 hover:underline">
                                        Delete
                                    </button>
                                )}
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
                                                {answer.author_id === user?.id && (
                                                    <button onClick={() => removeAnswer(answer.id)} className="text-xs text-rose-600 hover:underline">
                                                        Delete
                                                    </button>
                                                )}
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
                                <Button tone="student"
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
        </div>
    );
}

function CourseTasksPanel({ courseId }) {
    const [tasks, setTasks] = useState(null);
    const [error, setError] = useState("");

    const load = useCallback(() => {
        tasksApi
            .listCourseTasks(courseId, { limit: 50 })
            .then(async (res) => {
                const withSubmissions = await Promise.all(
                    res.data.map(async (task) => {
                        const subRes = await tasksApi.listSubmissions(task.id, { limit: 1 }).catch(() => ({ data: [] }));
                        return { ...task, mySubmission: subRes.data[0] || null };
                    })
                );
                setTasks(withSubmissions);
            })
            .catch((err) => setError(apiErrorMessage(err)));
    }, [courseId]);

    useEffect(() => {
        load();
    }, [load]);

    if (error) return <p className="text-sm font-medium text-rose-600">{error}</p>;
    if (!tasks) return <p className="text-sm text-[#8a948b]">Loading...</p>;
    if (tasks.length === 0) return <p className="rounded-2xl border border-dashed border-[#dde6dc] bg-white p-6 text-center text-sm text-[#8a948b]">No tasks assigned yet.</p>;

    return (
        <div className="max-w-2xl space-y-4">
            {tasks.map((task) => (
                <TaskCard key={task.id} task={task} onSubmitted={load} />
            ))}
        </div>
    );
}

function TaskCard({ task, onSubmitted }) {
    const [description, setDescription] = useState("");
    const [attachment, setAttachment] = useState(null);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState("");

    const submission = task.mySubmission;
    const graded = submission && submission.obtained_marks !== null && submission.obtained_marks !== undefined;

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
