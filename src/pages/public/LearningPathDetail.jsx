import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { getPathBySlug, enrollInPath } from "../../api/learningPaths.js";
import { useAuth } from "../../context/AuthContext.jsx";
import { apiErrorMessage } from "../../api/client.js";
import { LoadingSpinner, ErrorState } from "../../components/Feedback.jsx";
import { courseGradient } from "../../utils/courseThumbnail.js";

export default function LearningPathDetail() {
    const { slug } = useParams();
    const { user } = useAuth();
    const navigate = useNavigate();
    const [path, setPath] = useState(null);
    const [error, setError] = useState(null);
    const [joinState, setJoinState] = useState(null); // null | "loading" | result object | "error"

    useEffect(() => {
        setPath(null);
        setError(null);
        getPathBySlug(slug)
            .then(setPath)
            .catch((err) => setError(apiErrorMessage(err)));
    }, [slug]);

    const handleJoin = async () => {
        if (!user) return navigate("/signin", { state: { from: `/learning-paths/${slug}` } });
        setJoinState("loading");
        try {
            const result = await enrollInPath(slug);
            setJoinState(result);
        } catch (err) {
            setJoinState("error");
            setError(apiErrorMessage(err));
        }
    };

    if (error && !path) return <div className="mx-auto max-w-3xl px-5 py-16"><ErrorState message={error} /></div>;
    if (!path) return <div className="min-h-[55vh] py-16"><LoadingSpinner /></div>;

    return (
        <div className="bg-[#fafbf8]">
            <section className="bg-[#edf3ed]">
                <div className="mx-auto max-w-7xl px-5 py-10 sm:px-8 lg:px-12">
                    <nav className="text-xs font-medium text-[#819087]">
                        <Link to="/" className="hover:text-[#315d49]">Home</Link>
                        <span className="mx-2">/</span>
                        <Link to="/learning-paths" className="hover:text-[#315d49]">Learning paths</Link>
                        <span className="mx-2">/</span>
                        <span className="text-[#4b6253]">{path.title}</span>
                    </nav>

                    <div className="mt-6 flex flex-col items-center gap-6 rounded-3xl border border-[#d8e4d8] bg-white/70 p-6 sm:p-8 md:flex-row md:gap-8">
                        <div className="grid h-20 w-20 shrink-0 place-items-center rounded-2xl bg-[#355f40] p-3 sm:h-24 sm:w-24">
                            <img src="/assets/learning-paths/flag.png" alt="" className="h-full w-full object-contain" />
                        </div>
                        <div className="min-w-0 flex-1 text-center md:text-left">
                            <span className="inline-block rounded-full border border-[#d8e4d8] bg-white px-3 py-1.5 text-[10px] font-bold uppercase tracking-[.16em] text-[#52735b]">
                                Specialization
                            </span>
                            <h1 className="mt-3 text-3xl font-semibold leading-[1.12] tracking-[-.04em] text-[#20352c] sm:text-4xl">{path.title}</h1>
                            {path.description && <p className="mt-3 max-w-2xl text-sm leading-6 text-[#6e7c72] sm:text-base">{path.description}</p>}
                        </div>
                        <div className="flex w-full shrink-0 items-center gap-3 rounded-2xl bg-[#fdf6e9] p-4 md:w-56 md:flex-col md:text-center">
                            <span className="text-3xl">🎓</span>
                            <div>
                                <p className="text-sm font-bold text-[#5a4a1f]">Get One Certificate</p>
                                <p className="text-xs text-[#8a7b4a]">
                                    {path.courses?.length || 0} courses, finish them all to earn it
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            <div className="mx-auto grid max-w-7xl gap-8 px-5 py-9 sm:px-8 md:grid-cols-[1fr_310px] md:gap-12 md:py-12 lg:px-12">
                <div className="space-y-6">
                    <img src="/assets/learning-paths/path-graphic.png" alt="" className="hidden w-full rounded-2xl border border-[#e9ede7] bg-white sm:block" />
                    <h2 className="text-xl font-semibold tracking-tight text-[#26392e]">Your path, step by step</h2>
                    <div className="-mx-1 flex gap-1 overflow-x-auto pb-2 sm:flex-wrap sm:overflow-visible">
                        {path.courses?.map((course, index) => (
                            <div key={course.id} className="flex shrink-0 items-center">
                                <Link to={`/courses/${course.slug}`} className="group flex w-28 flex-col items-center gap-2 px-2 text-center sm:w-32">
                                    <span
                                        className={`grid h-16 w-16 shrink-0 place-items-center rounded-2xl bg-gradient-to-br text-xl font-bold text-white shadow-sm transition group-hover:-translate-y-0.5 sm:h-20 sm:w-20 ${courseGradient(
                                            course.id
                                        )}`}
                                    >
                                        {index + 1}
                                    </span>
                                    <p className="line-clamp-2 text-xs font-semibold text-[#344b3d] group-hover:text-[#1f3528] sm:text-sm">{course.title}</p>
                                </Link>
                                {index < path.courses.length - 1 && <span className="mb-6 shrink-0 text-xl text-[#aebfaf]">→</span>}
                            </div>
                        ))}
                    </div>

                    <h2 className="pt-2 text-xl font-semibold tracking-tight text-[#26392e]">Courses in this path</h2>
                    <ol className="space-y-3">
                        {path.courses?.map((course, index) => (
                            <li key={course.id} className="flex items-center gap-4 rounded-2xl border border-[#e9ede7] bg-white p-4">
                                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-[#edf3ed] text-sm font-semibold text-[#52735b]">
                                    {index + 1}
                                </span>
                                <div className="min-w-0 flex-1">
                                    <Link to={`/courses/${course.slug}`} className="font-semibold text-[#344b3d] hover:text-[#1f3528]">
                                        {course.title}
                                    </Link>
                                    <p className="mt-0.5 text-xs text-[#8a948b] capitalize">{course.level || "All levels"} · {course.duration_text || "Self-paced"}</p>
                                </div>
                                {Number(course.price) > 0 && (
                                    <span className="shrink-0 rounded-full bg-[#fdf1e4] px-3 py-1.5 text-xs font-semibold text-[#c06a16]">
                                        Rs. {Number(course.price).toLocaleString()}
                                    </span>
                                )}
                            </li>
                        ))}
                    </ol>
                </div>

                <aside className="md:sticky md:top-24 md:self-start">
                    <div className="rounded-3xl border border-[#e5ebe3] bg-white p-5 shadow-lg shadow-[#263f31]/[.05] sm:p-6">
                        <p className="text-xs font-bold uppercase tracking-[.16em] text-[#73917a]">Your next step</p>
                        <h2 className="mt-2 text-xl font-semibold tracking-tight text-[#2e4033]">Start the specialization.</h2>
                        <p className="mt-2 text-sm leading-6 text-[#7a867c]">
                            Joining auto-enrolls you in every free course in this path. Any paid course is left for you to
                            pay for separately from its own page.
                        </p>

                        {joinState && typeof joinState === "object" ? (
                            <div className="mt-5 rounded-xl bg-[#edf6ed] p-3 text-sm text-[#46704e]">
                                <p className="font-semibold">You're in! Find these courses in your learning space.</p>
                                {joinState.needsPayment?.length > 0 && (
                                    <div className="mt-3 border-t border-[#d8e8d9] pt-3">
                                        <p className="font-semibold text-[#89703b]">These courses still need payment:</p>
                                        <ul className="mt-1.5 space-y-1">
                                            {joinState.needsPayment.map((c) => (
                                                <li key={c.id}>
                                                    <Link to={`/courses/${c.slug}`} className="text-[#89703b] underline">
                                                        {c.title} - Rs. {Number(c.price).toLocaleString()}
                                                    </Link>
                                                </li>
                                            ))}
                                        </ul>
                                    </div>
                                )}
                            </div>
                        ) : (
                            <button
                                onClick={handleJoin}
                                disabled={joinState === "loading"}
                                className="mt-5 w-full rounded-full bg-[#355f40] px-5 py-3.5 text-sm font-semibold text-white transition hover:bg-[#2a4d33] disabled:cursor-wait disabled:opacity-60"
                            >
                                {joinState === "loading" ? "One moment…" : user ? "Join this path ↗" : "Sign in to join ↗"}
                            </button>
                        )}
                        {joinState === "error" && <p className="mt-3 text-xs text-[#9a5950]">{error}</p>}
                    </div>
                </aside>
            </div>
        </div>
    );
}
