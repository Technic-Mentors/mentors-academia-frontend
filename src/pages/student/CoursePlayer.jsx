import { useEffect, useState, useCallback, useRef } from "react";
import { useParams } from "react-router-dom";
import { getEnrollmentProgress, completeLesson, trackTime } from "../../api/enrollments.js";
import * as quizzesApi from "../../api/quizzes.js";
import * as discussionsApi from "../../api/discussions.js";
import * as tasksApi from "../../api/tasks.js";
import * as peerReviewsApi from "../../api/peerReviews.js";
import * as resourcesApi from "../../api/resources.js";
import * as announcementsApi from "../../api/announcements.js";
import * as lessonNotesApi from "../../api/lessonNotes.js";
import * as videoBookmarksApi from "../../api/videoBookmarks.js";
import { useAuth } from "../../context/AuthContext.jsx";
import { useToast } from "../../context/ToastContext.jsx";
import { LoadingSpinner, ErrorState } from "../../components/Feedback.jsx";
import { apiErrorMessage } from "../../api/client.js";
import { getYoutubeEmbedUrl } from "../../utils/youtube.js";
import Button from "../../components/Button.jsx";
import Icon from "../../components/Icon.jsx";
import TaskCard from "../../components/TaskCard.jsx";

// Loads the official YouTube IFrame API script once (not an npm package - a
// plain <script> tag, so timestamp bookmarks can call getCurrentTime()/seekTo()
// on an existing embed instead of needing a different player entirely).
let youtubeApiPromise = null;
function loadYoutubeApi() {
    if (window.YT?.Player) return Promise.resolve(window.YT);
    if (youtubeApiPromise) return youtubeApiPromise;
    youtubeApiPromise = new Promise((resolve) => {
        const previous = window.onYouTubeIframeAPIReady;
        window.onYouTubeIframeAPIReady = () => {
            previous?.();
            resolve(window.YT);
        };
        const tag = document.createElement("script");
        tag.src = "https://www.youtube.com/iframe_api";
        document.body.appendChild(tag);
    });
    return youtubeApiPromise;
}

export default function CoursePlayer() {
    const toast = useToast();
    const { enrollmentId } = useParams();
    const [progress, setProgress] = useState(null);
    const [error, setError] = useState(null);
    const [activeLessonId, setActiveLessonId] = useState(null);
    const [completing, setCompleting] = useState(false);
    const [activeTab, setActiveTab] = useState("lessons");
    const [justCompleted, setJustCompleted] = useState(null);
    const youtubePlayerRef = useRef(null);
    const videoRef = useRef(null);

    const load = useCallback(() => {
        getEnrollmentProgress(enrollmentId)
            .then((data) => {
                setProgress(data);
                setActiveLessonId(
                    (current) =>
                        current ??
                        (data.lessons.find((l) => l.status !== "completed" && !l.locked) || data.lessons[0])?.lesson_id ??
                        null
                );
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

    // Derived from progress (may still be null here, pre-load) so these can
    // sit before the early returns below - every Hook in this component must
    // run on every render, loading or not.
    const activeLessonPreLoad = progress?.lessons.find((l) => l.lesson_id === activeLessonId) || progress?.lessons[0];
    const rawEmbedUrl = activeLessonPreLoad ? getYoutubeEmbedUrl(activeLessonPreLoad.video_url) : null;
    const youtubePlayerId = activeLessonPreLoad ? `yt-player-${activeLessonPreLoad.lesson_id}` : null;
    const embedUrl = rawEmbedUrl ? `${rawEmbedUrl}?enablejsapi=1&origin=${window.location.origin}` : null;

    // Wires the YouTube IFrame API to the current lesson's embed so bookmarks
    // can read/seek its playback position - re-runs whenever the lesson (and
    // therefore the iframe) changes.
    useEffect(() => {
        youtubePlayerRef.current = null;
        if (!embedUrl || !youtubePlayerId) return undefined;
        let cancelled = false;
        loadYoutubeApi().then((YT) => {
            if (cancelled) return;
            youtubePlayerRef.current = new YT.Player(youtubePlayerId, {});
        });
        return () => {
            cancelled = true;
        };
    }, [embedUrl, youtubePlayerId]);

    if (error) return <ErrorState message={error} />;
    if (!progress) return <LoadingSpinner />;

    const byModule = groupByModule(progress.lessons);
    const activeLesson = activeLessonPreLoad;
    const activeIndex = progress.lessons.findIndex((l) => l.lesson_id === activeLesson?.lesson_id);

    const getCurrentPlaybackSeconds = () => {
        if (youtubePlayerRef.current?.getCurrentTime) return Math.floor(youtubePlayerRef.current.getCurrentTime());
        if (videoRef.current) return Math.floor(videoRef.current.currentTime);
        return 0;
    };

    const seekPlaybackTo = (seconds) => {
        if (youtubePlayerRef.current?.seekTo) youtubePlayerRef.current.seekTo(seconds, true);
        else if (videoRef.current) videoRef.current.currentTime = seconds;
    };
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
                                <span className="grid h-5 w-5 place-items-center rounded-full bg-[#355f40] text-white"><Icon name="play" className="h-3 w-3" /></span>
                                {progress.lessons.length} Lessons
                            </span>
                            {progress.requiredMinutes != null && (
                                <span className="flex items-center gap-1.5">
                                    <span className="grid h-5 w-5 place-items-center rounded-full bg-white"><Icon name="clock" className="h-3 w-3 text-[#355f40]" /></span>
                                    {formatMinutes(progress.timeSpentMinutes)} / {formatMinutes(progress.requiredMinutes)}
                                </span>
                            )}
                            <span className="flex items-center gap-1.5 capitalize">
                                <span className="grid h-5 w-5 place-items-center rounded-full bg-white"><Icon name="trophy" className="h-3 w-3 text-[#355f40]" /></span>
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
                {[
                    { key: "lessons", label: "Lessons" },
                    { key: "tasks", label: "Tasks" },
                    { key: "announcements", label: "Announcements", icon: "megaphone" }
                ].map((tab) => (
                    <button
                        key={tab.key}
                        onClick={() => setActiveTab(tab.key)}
                        className={`flex items-center gap-1.5 border-b-2 px-3 pb-2.5 text-sm font-semibold transition ${
                            activeTab === tab.key ? "border-[#52765b] text-[#344638]" : "border-transparent text-[#8a948b] hover:text-[#52765b]"
                        }`}
                    >
                        {tab.icon && <Icon name={tab.icon} className="h-3.5 w-3.5" />}
                        {tab.label}
                    </button>
                ))}
            </div>

            {activeTab === "tasks" ? (
                <CourseTasksPanel courseId={progress.enrollment.course_id} />
            ) : activeTab === "announcements" ? (
                <CourseAnnouncementsPanel courseId={progress.enrollment.course_id} />
            ) : (
            <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
                <div>
                    {activeLesson?.locked ? (
                        <LockedLessonPanel lesson={activeLesson} />
                    ) : (
                    <>
                    <div className="overflow-hidden rounded-2xl border border-[#e7ece5] bg-black">
                        {embedUrl ? (
                            <div className="aspect-video">
                                <iframe
                                    key={embedUrl}
                                    id={youtubePlayerId}
                                    src={embedUrl}
                                    title={activeLesson.title}
                                    className="h-full w-full"
                                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                                    allowFullScreen
                                />
                            </div>
                        ) : activeLesson?.video_url ? (
                            <video key={activeLesson.video_url} ref={videoRef} controls className="aspect-video w-full bg-black" src={activeLesson.video_url} />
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
                                <Icon name="trophy" className="h-7 w-7 shrink-0 text-[#c9951f]" />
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
                                <span className="flex shrink-0 items-center gap-1 text-xs font-semibold text-[#8a7b4a]">
                                    <Icon name="trophy" className="h-3.5 w-3.5" />
                                    Course complete!
                                </span>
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

                    {activeLesson && (activeLesson.video_url || embedUrl) && (
                        <LessonBookmarks
                            key={`bm-${activeLesson.lesson_id}`}
                            lessonId={activeLesson.lesson_id}
                            getCurrentSeconds={getCurrentPlaybackSeconds}
                            seekTo={seekPlaybackTo}
                        />
                    )}
                    {activeLesson && <LessonNotes key={`notes-${activeLesson.lesson_id}`} lessonId={activeLesson.lesson_id} />}
                    {activeLesson?.has_quiz && <LessonQuiz key={activeLesson.lesson_id} lessonId={activeLesson.lesson_id} />}
                    {activeLesson?.has_resources && <LessonResources key={`res-${activeLesson.lesson_id}`} lessonId={activeLesson.lesson_id} />}
                    {activeLesson && <LessonDiscussion key={activeLesson.lesson_id} lessonId={activeLesson.lesson_id} />}
                    </>
                    )}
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
                                                    {lesson.locked ? <Icon name="lock" className="h-3 w-3" /> : isDone ? "✓" : idx + 1}
                                                </span>
                                                <span
                                                    className={`min-w-0 flex-1 truncate ${
                                                        lesson.locked ? "italic text-[#aab3ab]" : isDone && !isActive ? "text-[#9aa49b]" : ""
                                                    }`}
                                                >
                                                    {lesson.title}
                                                    {lesson.has_quiz && (
                                                        <span title="Has a quiz">
                                                            <Icon name="quiz" className="ml-1.5 inline h-3 w-3 text-[#8a948b]" />
                                                        </span>
                                                    )}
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

function LockedLessonPanel({ lesson }) {
    const releaseDate = lesson?.release_at ? new Date(lesson.release_at) : null;
    return (
        <div className="grid aspect-video place-items-center rounded-2xl border border-[#e7ece5] bg-[#f5f7f3] p-6 text-center">
            <div>
                <Icon name="lock" className="mx-auto h-8 w-8 text-[#8a948b]" />
                <h3 className="mt-3 font-semibold text-[#344638]">{lesson.title}</h3>
                <p className="mt-1 text-sm text-[#62706b]">
                    {releaseDate
                        ? `This lesson unlocks on ${releaseDate.toLocaleDateString(undefined, { dateStyle: "long" })} at ${releaseDate.toLocaleTimeString(undefined, { timeStyle: "short" })}.`
                        : "This lesson isn't available yet."}
                </p>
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
                            <p className={`flex items-center gap-1.5 text-sm font-bold ${result.passed ? "text-[#355f40]" : "text-rose-600"}`}>
                                {result.passed && <Icon name="trophy" className="h-4 w-4" />}
                                {result.passed ? "You passed!" : "Not quite there yet"}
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
            <div className="flex items-center gap-2.5">
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-[#eaf2e8] text-[#355f40]">
                    <Icon name="chatBubble" className="h-4 w-4" />
                </span>
                <div>
                    <h3 className="font-semibold text-[#344638]">Questions & Answers</h3>
                    <p className="text-xs text-[#8a948b]">Ask questions and get help from your instructor.</p>
                </div>
            </div>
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

function formatFileSize(bytes) {
    if (!bytes) return "";
    if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function formatTimestamp(totalSeconds) {
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    return `${minutes}:${String(seconds).padStart(2, "0")}`;
}

function LessonBookmarks({ lessonId, getCurrentSeconds, seekTo }) {
    const toast = useToast();
    const [bookmarks, setBookmarks] = useState(null);
    const [adding, setAdding] = useState(false);

    const load = useCallback(() => {
        videoBookmarksApi.listBookmarks(lessonId).then(setBookmarks).catch(() => setBookmarks([]));
    }, [lessonId]);

    useEffect(() => {
        load();
    }, [load]);

    const addBookmark = async () => {
        setAdding(true);
        try {
            const timestampSeconds = getCurrentSeconds();
            await videoBookmarksApi.createBookmark(lessonId, { timestampSeconds, title: `Bookmark at ${formatTimestamp(timestampSeconds)}` });
            load();
        } catch (err) {
            toast.error(apiErrorMessage(err));
        } finally {
            setAdding(false);
        }
    };

    const remove = async (id) => {
        try {
            await videoBookmarksApi.deleteBookmark(id);
            load();
        } catch (err) {
            toast.error(apiErrorMessage(err));
        }
    };

    return (
        <div className="mt-4 rounded-2xl border border-[#e7ece5] bg-white p-5">
            <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                    <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-[#eaf2e8] text-[#355f40]">
                        <Icon name="bookmark" className="h-4 w-4" />
                    </span>
                    <div>
                        <h3 className="font-semibold text-[#344638]">Bookmarks</h3>
                        <p className="text-xs text-[#8a948b]">Jump back to a moment that mattered.</p>
                    </div>
                </div>
                <Button tone="student" variant="secondary" onClick={addBookmark} disabled={adding} className="px-3 py-1.5 text-xs">
                    {adding ? "Saving..." : "+ Bookmark this moment"}
                </Button>
            </div>
            {bookmarks && bookmarks.length > 0 && (
                <ul className="mt-3 space-y-1.5">
                    {bookmarks.map((bookmark) => (
                        <li key={bookmark.id} className="flex items-center justify-between gap-2 rounded-xl bg-[#f8faf7] px-3 py-2 text-sm">
                            <button onClick={() => seekTo(bookmark.timestamp_seconds)} className="flex min-w-0 items-center gap-2 text-left text-[#344638] hover:underline">
                                <span className="shrink-0 rounded-full bg-[#eaf2e8] px-2 py-0.5 text-xs font-semibold text-[#355f40]">
                                    {formatTimestamp(bookmark.timestamp_seconds)}
                                </span>
                                <span className="truncate">{bookmark.title}</span>
                            </button>
                            <button onClick={() => remove(bookmark.id)} className="shrink-0 text-xs text-rose-600 hover:underline">
                                Delete
                            </button>
                        </li>
                    ))}
                </ul>
            )}
        </div>
    );
}

function LessonNotes({ lessonId }) {
    const toast = useToast();
    const [notes, setNotes] = useState(null);
    const [draft, setDraft] = useState("");
    const [saving, setSaving] = useState(false);
    const [editingId, setEditingId] = useState(null);
    const [editBody, setEditBody] = useState("");

    const load = useCallback(() => {
        lessonNotesApi.listLessonNotes(lessonId).then(setNotes).catch(() => setNotes([]));
    }, [lessonId]);

    useEffect(() => {
        load();
    }, [load]);

    const add = async () => {
        if (!draft.trim()) return;
        setSaving(true);
        try {
            await lessonNotesApi.createLessonNote(lessonId, draft.trim());
            setDraft("");
            load();
        } catch (err) {
            toast.error(apiErrorMessage(err));
        } finally {
            setSaving(false);
        }
    };

    const saveEdit = async (id) => {
        if (!editBody.trim()) return;
        try {
            await lessonNotesApi.updateLessonNote(id, editBody.trim());
            setEditingId(null);
            load();
        } catch (err) {
            toast.error(apiErrorMessage(err));
        }
    };

    const remove = async (id) => {
        try {
            await lessonNotesApi.deleteLessonNote(id);
            load();
        } catch (err) {
            toast.error(apiErrorMessage(err));
        }
    };

    return (
        <div className="mt-4 rounded-2xl border border-[#e7ece5] bg-white p-5">
            <div className="flex items-center gap-2.5">
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-[#eaf2e8] text-[#355f40]">
                    <Icon name="document" className="h-4 w-4" />
                </span>
                <div>
                    <h3 className="font-semibold text-[#344638]">My Notes</h3>
                    <p className="text-xs text-[#8a948b]">Private to you - only visible here.</p>
                </div>
            </div>
            <div className="mt-3 flex gap-2">
                <textarea
                    className="flex-1 rounded-xl border border-[#dbe3da] px-3 py-2 text-sm outline-none focus:border-[#9ab59b]"
                    rows={2}
                    placeholder="Write a note for this lesson..."
                    value={draft}
                    onChange={(e) => setDraft(e.target.value)}
                    maxLength={4000}
                />
                <Button tone="student" onClick={add} disabled={saving || !draft.trim()} className="self-end px-3 py-2 text-xs">
                    {saving ? "Saving..." : "Save"}
                </Button>
            </div>
            {notes && notes.length > 0 && (
                <ul className="mt-4 space-y-2">
                    {notes.map((note) => (
                        <li key={note.id} className="rounded-xl bg-[#f8faf7] p-3">
                            {editingId === note.id ? (
                                <div>
                                    <textarea
                                        className="w-full rounded-xl border border-[#dbe3da] px-3 py-2 text-sm outline-none focus:border-[#9ab59b]"
                                        rows={2}
                                        value={editBody}
                                        onChange={(e) => setEditBody(e.target.value)}
                                        maxLength={4000}
                                    />
                                    <div className="mt-2 flex justify-end gap-2 text-xs font-semibold">
                                        <button onClick={() => setEditingId(null)} className="text-[#8a948b] hover:underline">
                                            Cancel
                                        </button>
                                        <button onClick={() => saveEdit(note.id)} className="text-[#52765b] hover:underline">
                                            Save
                                        </button>
                                    </div>
                                </div>
                            ) : (
                                <>
                                    <p className="whitespace-pre-wrap text-sm text-[#4a564c]">{note.body}</p>
                                    <div className="mt-2 flex items-center justify-between">
                                        <span className="text-xs text-[#8a948b]">{timeAgo(note.updated_at)}</span>
                                        <div className="flex gap-2 text-xs font-semibold">
                                            <button
                                                onClick={() => {
                                                    setEditingId(note.id);
                                                    setEditBody(note.body);
                                                }}
                                                className="text-[#52765b] hover:underline"
                                            >
                                                Edit
                                            </button>
                                            <button onClick={() => remove(note.id)} className="text-rose-600 hover:underline">
                                                Delete
                                            </button>
                                        </div>
                                    </div>
                                </>
                            )}
                        </li>
                    ))}
                </ul>
            )}
        </div>
    );
}

function LessonResources({ lessonId }) {
    const [resources, setResources] = useState(null);

    useEffect(() => {
        resourcesApi.listLessonResources(lessonId).then(setResources).catch(() => setResources([]));
    }, [lessonId]);

    if (!resources || resources.length === 0) return null;

    return (
        <div className="mt-4 rounded-2xl border border-[#e7ece5] bg-white p-5">
            <h3 className="flex items-center gap-1.5 font-semibold text-[#344638]">
                <Icon name="paperclip" className="h-4 w-4" />
                Resources
            </h3>
            <ul className="mt-3 space-y-2">
                {resources.map((resource) => (
                    <li key={resource.id}>
                        <a
                            href={resource.file_url}
                            target="_blank"
                            rel="noreferrer"
                            className="flex items-center justify-between gap-2 rounded-xl bg-[#f8faf7] px-3 py-2 text-sm font-medium text-[#344638] hover:bg-[#eef1ec]"
                        >
                            <span className="min-w-0 truncate">{resource.title}</span>
                            {resource.file_size ? <span className="shrink-0 text-xs text-[#8a948b]">{formatFileSize(resource.file_size)}</span> : null}
                        </a>
                    </li>
                ))}
            </ul>
        </div>
    );
}

function CourseAnnouncementsPanel({ courseId }) {
    const [announcements, setAnnouncements] = useState(null);
    const [error, setError] = useState("");

    useEffect(() => {
        announcementsApi
            .listAnnouncements(courseId)
            .then(setAnnouncements)
            .catch((err) => setError(apiErrorMessage(err)));
    }, [courseId]);

    if (error) return <p className="text-sm font-medium text-rose-600">{error}</p>;
    if (!announcements) return <p className="text-sm text-[#8a948b]">Loading...</p>;
    if (announcements.length === 0) {
        return <p className="rounded-2xl border border-dashed border-[#dde6dc] bg-white p-6 text-center text-sm text-[#8a948b]">No announcements yet.</p>;
    }

    return (
        <div className="max-w-2xl space-y-3">
            {announcements.map((announcement) => (
                <div key={announcement.id} className="rounded-2xl border border-[#e7ece5] bg-white p-4">
                    <div className="flex items-start justify-between gap-2">
                        <p className="font-semibold text-[#344638]">{announcement.title}</p>
                        <p className="shrink-0 text-xs text-[#8a948b]">{timeAgo(announcement.created_at)}</p>
                    </div>
                    <p className="mt-1.5 text-sm leading-6 text-[#62706b]">{announcement.message}</p>
                </div>
            ))}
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

