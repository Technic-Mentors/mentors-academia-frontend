import { useEffect, useState, useCallback } from "react";
import { useParams } from "react-router-dom";
import { getEnrollmentProgress, completeLesson, trackTime } from "../../api/enrollments.js";
import * as quizzesApi from "../../api/quizzes.js";
import { LoadingSpinner, ErrorState } from "../../components/Feedback.jsx";
import { apiErrorMessage } from "../../api/client.js";
import { getYoutubeEmbedUrl } from "../../utils/youtube.js";
import Button from "../../components/Button.jsx";

export default function CoursePlayer() {
    const { enrollmentId } = useParams();
    const [progress, setProgress] = useState(null);
    const [error, setError] = useState(null);
    const [activeLessonId, setActiveLessonId] = useState(null);
    const [completing, setCompleting] = useState(false);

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

    const markComplete = async (lessonId) => {
        setCompleting(true);
        try {
            await completeLesson(lessonId);
            load();
        } catch (err) {
            alert(apiErrorMessage(err));
        } finally {
            setCompleting(false);
        }
    };

    if (error) return <ErrorState message={error} />;
    if (!progress) return <LoadingSpinner />;

    const byModule = groupByModule(progress.lessons);
    const activeLesson = progress.lessons.find((l) => l.lesson_id === activeLessonId) || progress.lessons[0];
    const embedUrl = activeLesson ? getYoutubeEmbedUrl(activeLesson.video_url) : null;

    return (
        <div className="max-w-5xl">
            <div className="mb-6">
                <div className="mb-1 flex justify-between text-sm text-[#4a564c]">
                    <span>Course progress</span>
                    <span>{progress.percentComplete}%</span>
                </div>
                <div className="h-2 w-full rounded-full bg-[#eef2ed]">
                    <div className="h-2 rounded-full bg-[#52765b]" style={{ width: `${progress.percentComplete}%` }} />
                </div>

                {progress.requiredMinutes != null && (
                    <div className="mt-3">
                        <div className="mb-1 flex justify-between text-sm text-[#4a564c]">
                            <span>Study time</span>
                            <span>
                                {formatMinutes(progress.timeSpentMinutes)} / {formatMinutes(progress.requiredMinutes)}
                            </span>
                        </div>
                        <div className="h-2 w-full rounded-full bg-[#eef2ed]">
                            <div
                                className="h-2 rounded-full bg-[#7c6fd1]"
                                style={{ width: `${Math.min(100, Math.round((progress.timeSpentMinutes / Math.max(progress.requiredMinutes, 1)) * 100))}%` }}
                            />
                        </div>
                        {progress.percentComplete === 100 && progress.timeSpentMinutes < progress.requiredMinutes && (
                            <p className="mt-1.5 text-xs text-[#8a948b]">
                                Keep this page open to log study time - your certificate is issued once you reach the required time.
                            </p>
                        )}
                    </div>
                )}
            </div>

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
                                    <Button onClick={() => markComplete(activeLesson.lesson_id)} disabled={completing} className="px-4 py-1.5 text-xs">
                                        {completing ? "Saving..." : "Mark complete"}
                                    </Button>
                                )}
                            </div>
                            {activeLesson.description && <p className="mt-2 text-sm leading-6 text-[#62706b]">{activeLesson.description}</p>}
                        </div>
                    )}
                    {activeLesson?.has_quiz && <LessonQuiz key={activeLesson.lesson_id} lessonId={activeLesson.lesson_id} />}
                </div>

                <div className="space-y-4">
                    {Object.entries(byModule).map(([moduleId, lessons]) => (
                        <div key={moduleId} className="rounded-2xl border border-[#e7ece5] bg-white p-3">
                            <ul className="space-y-1">
                                {lessons.map((lesson) => (
                                    <li key={lesson.lesson_id}>
                                        <button
                                            onClick={() => setActiveLessonId(lesson.lesson_id)}
                                            className={`flex w-full items-center justify-between gap-2 rounded-xl px-3 py-2.5 text-left text-sm transition ${
                                                lesson.lesson_id === activeLesson?.lesson_id ? "bg-[#eaf2e8] text-[#355f40]" : "text-[#4a564c] hover:bg-[#f5f8f3]"
                                            }`}
                                        >
                                            <span className={lesson.status === "completed" ? "line-through text-[#9aa49b]" : ""}>
                                                {lesson.title}
                                                {lesson.has_quiz && <span className="ml-1.5 text-xs text-[#8a948b]" title="Has a quiz">📝</span>}
                                            </span>
                                            {lesson.status === "completed" && <span className="shrink-0 text-xs text-[#52765b]">✓</span>}
                                        </button>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    ))}
                </div>
            </div>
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
                    <p className={`text-sm font-semibold ${result.passed ? "text-[#355f40]" : "text-rose-600"}`}>
                        {result.passed ? "You passed! " : "Not quite - "}
                        Score: {result.score}% (passing score: {result.passingScore}%)
                    </p>
                    <div className="mt-3 space-y-4">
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
                <div className="mt-4 space-y-4">
                    {quiz.questions.map((question) => (
                        <div key={question.id}>
                            <p className="text-sm font-medium text-[#344638]">{question.question_text}</p>
                            <div className="mt-2 space-y-1.5">
                                {question.options.map((option) => (
                                    <label key={option.id} className="flex items-center gap-2 text-sm text-[#4a564c]">
                                        <input
                                            type="radio"
                                            name={`question-${question.id}`}
                                            checked={answers[question.id] === option.id}
                                            onChange={() => setAnswers((a) => ({ ...a, [question.id]: option.id }))}
                                        />
                                        {option.option_text}
                                    </label>
                                ))}
                            </div>
                        </div>
                    ))}
                    <Button onClick={submit} disabled={!allAnswered || submitting} className="px-4 py-1.5 text-xs">
                        {submitting ? "Submitting..." : "Submit quiz"}
                    </Button>
                </div>
            )}
        </div>
    );
}
