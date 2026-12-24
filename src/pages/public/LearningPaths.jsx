import { Link } from "react-router-dom";
import usePaginatedList from "../../hooks/usePaginatedList.js";
import { listPaths } from "../../api/learningPaths.js";
import { LoadingSpinner, ErrorState, EmptyState } from "../../components/Feedback.jsx";
import Pagination from "../../components/Pagination.jsx";
import { courseGradient } from "../../utils/courseThumbnail.js";

export default function LearningPaths() {
    const { data, pagination, isLoading, error, setPage, setLimit, refetch } = usePaginatedList(listPaths, {});

    return (
        <div className="bg-[#fafbf8]">
            <section className="relative overflow-hidden bg-[#edf3ed]">
                <div className="absolute -right-24 -top-48 h-[34rem] w-[34rem] rounded-full bg-[#d8e9dc]" />
                <div className="relative mx-auto flex max-w-7xl flex-col items-center gap-6 px-5 py-12 sm:px-8 md:flex-row md:py-16 lg:px-12">
                    <div className="min-w-0 flex-1 text-center md:text-left">
                        <nav className="text-xs font-medium text-[#819087]">
                            <Link to="/" className="hover:text-[#315d49]">Home</Link>
                            <span className="mx-2">/</span>
                            <span className="text-[#4b6253]">Learning paths</span>
                        </nav>
                        <p className="mt-6 text-xs font-bold uppercase tracking-[.2em] text-[#71927b]">Go further</p>
                        <h1 className="mt-3 text-4xl font-semibold tracking-[-.05em] text-[#20352c] sm:text-5xl">
                            Specializations worth <span className="font-serif font-normal italic text-[#528067]">finishing.</span>
                        </h1>
                        <p className="mt-3 max-w-xl text-sm leading-6 text-[#718078] sm:text-base">
                            A curated sequence of courses that build on each other - complete every course in a path and earn a
                            combined specialization certificate.
                        </p>
                    </div>
                    <img
                        src="/assets/illustrations/learning-paths.png"
                        alt=""
                        className="fade-up hidden w-full max-w-[280px] shrink-0 drop-shadow-sm md:block xl:max-w-[320px]"
                    />
                </div>
            </section>

            <section className="mx-auto max-w-7xl px-5 py-9 sm:px-8 md:py-12 lg:px-12">
                {isLoading && (
                    <div className="rounded-3xl border border-[#edf0eb] bg-white py-12">
                        <LoadingSpinner />
                    </div>
                )}
                {error && (
                    <div className="rounded-3xl border border-[#edf0eb] bg-white p-8">
                        <ErrorState message={error} onRetry={refetch} />
                    </div>
                )}
                {!isLoading && !error && data.length === 0 && (
                    <div className="rounded-3xl border border-dashed border-[#d8e2d8] bg-white px-6 py-16 text-center">
                        <EmptyState title="No learning paths yet" subtitle="Check back soon for curated specializations." />
                    </div>
                )}
                {!isLoading && !error && data.length > 0 && (
                    <>
                    <div className="mb-4 flex items-center gap-2.5">
                        <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-[#eaf2e8] text-sm text-[#355f40]">🧭</span>
                        <h3 className="text-sm font-bold text-[#20352c]">Available Paths</h3>
                    </div>
                    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                        {data.map((path) => (
                            <Link
                                key={path.id}
                                to={`/learning-paths/${path.slug}`}
                                className="group overflow-hidden rounded-[1.35rem] border border-[#e8ece7] bg-white transition duration-300 hover:-translate-y-1 hover:border-[#d1ddd2] hover:shadow-xl hover:shadow-[#263f31]/[.07]"
                            >
                                <div className="relative aspect-[1.62] overflow-hidden bg-[#dae7dc]">
                                    {path.thumbnail_url ? (
                                        <img src={path.thumbnail_url} alt={path.title} className="h-full w-full object-cover" />
                                    ) : (
                                        <div className={`grid h-full w-full place-items-center bg-gradient-to-br text-4xl ${courseGradient(path.id)}`}>
                                            <span className="opacity-90">🧭</span>
                                        </div>
                                    )}
                                    <span className="absolute left-3 top-3 rounded-full border border-white/50 bg-white/90 px-3 py-1.5 text-[10px] font-bold uppercase tracking-[.12em] text-[#355440] backdrop-blur">
                                        Specialization
                                    </span>
                                </div>
                                <div className="p-4 sm:p-5">
                                    <h3 className="line-clamp-2 min-h-[3.3rem] text-[17px] font-semibold leading-snug tracking-[-.02em] text-[#263a30] transition group-hover:text-[#467358]">
                                        {path.title}
                                    </h3>
                                    {path.description && <p className="mt-2 line-clamp-2 text-sm text-[#849087]">{path.description}</p>}
                                    <div className="mt-4 flex items-center justify-between border-t border-[#f0f2ee] pt-3 text-xs text-[#8c958d]">
                                        <span>Combined certificate</span>
                                        <span className="font-semibold text-[#467358]">
                                            View path <span className="inline-block transition group-hover:translate-x-1">→</span>
                                        </span>
                                    </div>
                                </div>
                            </Link>
                        ))}
                    </div>
                    </>
                )}
                <div className="mt-8">
                    <Pagination pagination={pagination} onPageChange={setPage} onLimitChange={setLimit} />
                </div>
            </section>
        </div>
    );
}
