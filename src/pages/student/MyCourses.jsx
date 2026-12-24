import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import usePaginatedList from "../../hooks/usePaginatedList.js";
import { listMyEnrollments } from "../../api/enrollments.js";
import { listMyCertificates } from "../../api/certificates.js";
import { useAuth } from "../../context/AuthContext.jsx";
import { LoadingSpinner, ErrorState, EmptyState } from "../../components/Feedback.jsx";
import GamificationWidget from "../../components/GamificationWidget.jsx";
import CourseTopicTile from "../../components/CourseTopicTile.jsx";
import DateRangeFilter from "../../components/DateRangeFilter.jsx";
import SearchFilterBar, { FilterIconButton, useFilterToggle } from "../../components/FilterPanel.jsx";

function MiniStatCard({ icon, label, value, active, onClick, to }) {
    const content = (
        <>
            <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-[#eaf2e8] text-lg text-[#355f40]">{icon}</span>
            <div className="min-w-0 flex-1">
                <p className="truncate text-[10px] font-bold uppercase tracking-wide text-[#8a948b]">{label}</p>
                <p className="text-xl font-bold text-[#1f2e22]">{value}</p>
            </div>
            <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full border border-[#e4e9e3] text-xs text-[#52664f]">→</span>
        </>
    );
    const className = `flex items-center gap-3 rounded-2xl border p-3.5 text-left transition hover:-translate-y-0.5 ${
        active ? "border-[#355f40] bg-[#f2f8f2]" : "border-[#e7ece5] bg-white"
    }`;
    return to ? (
        <Link to={to} className={className}>
            {content}
        </Link>
    ) : (
        <button type="button" onClick={onClick} className={className}>
            {content}
        </button>
    );
}

const STATUS_LABEL = {
    pending: "Pending approval",
    approved: "In progress",
    completed: "Completed",
    rejected: "Rejected",
    cancelled: "Cancelled"
};

export default function MyCourses() {
    const { user } = useAuth();
    const { data, isLoading, error, params, setFilter, refetch } = usePaginatedList(listMyEnrollments, { limit: 50 });
    const [stats, setStats] = useState(null);
    const [continueTarget, setContinueTarget] = useState(null);
    const [filtersOpen, setFiltersOpen] = useFilterToggle();
    const [searchParams] = useSearchParams();

    useEffect(() => {
        setFilter("search", searchParams.get("q") || undefined);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [searchParams]);

    useEffect(() => {
        Promise.all([
            listMyEnrollments({ limit: 1 }),
            listMyEnrollments({ limit: 1, status: "approved" }),
            listMyEnrollments({ limit: 1, status: "completed" }),
            listMyCertificates({ limit: 1 })
        ]).then(([total, inProgress, completed, certificates]) => {
            setStats({
                total: total.pagination.totalRecords,
                inProgress: inProgress.pagination.totalRecords,
                completed: completed.pagination.totalRecords,
                certificates: certificates.pagination.totalRecords
            });
            setContinueTarget(inProgress.data[0] || null);
        });
    }, []);

    if (isLoading) return <LoadingSpinner />;
    if (error) return <ErrorState message={error} onRetry={refetch} />;

    return (
        <div>
            <div className="fade-up relative mb-5 overflow-hidden rounded-3xl border border-[#d8e8da] bg-gradient-to-br from-[#eaf6ec] to-[#dcefe0] p-6 sm:p-8">
                <div className="grid gap-6 lg:grid-cols-[1fr_auto] lg:items-center">
                    <div className="min-w-0">
                        <h1 className="text-2xl font-bold text-[#1f2e22] sm:text-3xl">Welcome back, {user?.name?.split(" ")[0] || "there"}! 👋</h1>
                        <p className="mt-1.5 text-sm text-[#52664f] sm:text-base">Keep learning. You're doing great!</p>
                        <Link
                            to={continueTarget ? `/student/courses/${continueTarget.id}` : "#enrolled-courses"}
                            className="mt-4 inline-flex items-center gap-2 rounded-full bg-[#355f40] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#2a4d33]"
                        >
                            Continue Learning <span aria-hidden="true">→</span>
                        </Link>
                        <svg viewBox="0 0 90 10" className="mt-3 h-2.5 w-20 text-[#355f40]" fill="none" aria-hidden="true">
                            <path d="M1 7c8-8 16 2 24-5s16 7 24 0 16-7 24 0 15 2 15 2" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                        </svg>
                    </div>
                    <img
                        src="/assets/illustrations/course-learning.png"
                        alt=""
                        className="hero-float mx-auto w-full max-w-[200px] object-contain sm:max-w-[240px] lg:max-w-[280px]"
                    />
                </div>
            </div>

            {stats && (
                <div className="mb-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
                    <MiniStatCard
                        icon="🎓"
                        label="Enrolled Courses"
                        value={stats.total}
                        active={!params.status}
                        onClick={() => {
                            setFilter("status", undefined);
                            setFiltersOpen(true);
                        }}
                    />
                    <MiniStatCard
                        icon="⏳"
                        label="In Progress"
                        value={stats.inProgress}
                        active={params.status === "approved"}
                        onClick={() => {
                            setFilter("status", "approved");
                            setFiltersOpen(true);
                        }}
                    />
                    <MiniStatCard
                        icon="✅"
                        label="Completed"
                        value={stats.completed}
                        active={params.status === "completed"}
                        onClick={() => {
                            setFilter("status", "completed");
                            setFiltersOpen(true);
                        }}
                    />
                    <MiniStatCard icon="🏅" label="Certificates" value={stats.certificates} to="/student/certificates" />
                </div>
            )}

            <GamificationWidget />

            <div id="enrolled-courses" className="mb-3 flex flex-wrap items-center justify-between gap-3">
                <h2 className="flex items-center gap-2 text-lg font-bold text-[#1f2e22]">
                    <span className="grid h-7 w-7 place-items-center rounded-full bg-[#eaf2e8] text-sm text-[#355f40]">📖</span>
                    My Enrolled Courses
                </h2>
                <div className="flex items-center gap-3">
                    <Link to="/student/my-courses" className="text-sm font-semibold text-[#355f40] hover:underline">
                        View All Courses →
                    </Link>
                    <FilterIconButton open={filtersOpen} onClick={() => setFiltersOpen((v) => !v)} />
                </div>
            </div>

            <div className="mb-4">
                <SearchFilterBar
                    open={filtersOpen}
                    filters={
                        <>
                            <select
                                aria-label="Filter by enrollment status"
                                value={params.status || ""}
                                onChange={(e) => setFilter("status", e.target.value || undefined)}
                                className="rounded-full border border-[#dfe7de] bg-white px-3 py-1.5 text-sm font-medium text-[#536656] outline-none focus:border-[#9ab59b]"
                            >
                                <option value="">All statuses</option>
                                <option value="pending">Pending approval</option>
                                <option value="approved">In progress</option>
                                <option value="completed">Completed</option>
                                <option value="rejected">Rejected</option>
                                <option value="cancelled">Cancelled</option>
                            </select>
                            <DateRangeFilter dateFrom={params.dateFrom} dateTo={params.dateTo} onChange={setFilter} />
                        </>
                    }
                />
            </div>

            {data.length === 0 ? (
                <EmptyState
                    illustration="/assets/empty-states/no-courses.png"
                    title="No courses found"
                    subtitle="Try a different filter, or explore the catalogue to enroll in your first course."
                />
            ) : (
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {data.map((enrollment) => {
                        const canContinue = ["approved", "completed"].includes(enrollment.status);
                        const percent = enrollment.percent_complete || 0;
                        return (
                            <div key={enrollment.id} className="overflow-hidden rounded-2xl border border-[#e7ece5] bg-white">
                                <div className="relative aspect-video w-full bg-[#eef2ed]">
                                    {enrollment.thumbnail_url ? (
                                        <img src={enrollment.thumbnail_url} alt="" className="h-full w-full object-cover" />
                                    ) : (
                                        <CourseTopicTile course={{ title: enrollment.course_title, id: enrollment.course_id }} className="h-full w-full" />
                                    )}
                                    <span className="absolute right-2 top-2 grid h-7 w-7 place-items-center rounded-full bg-white/90 text-sm text-[#355f40] shadow-sm">
                                        🔖
                                    </span>
                                    {enrollment.status === "completed" && (
                                        <span className="absolute left-2 top-2 rounded-full bg-[#355f40] px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-white shadow">
                                            ✓ Completed
                                        </span>
                                    )}
                                </div>
                                <div className="p-4">
                                    <h3 className="font-semibold text-[#344638]">{enrollment.course_title}</h3>
                                    <p className="mt-1 text-sm text-[#8a948b]">{STATUS_LABEL[enrollment.status]}</p>
                                    {canContinue && (
                                        <>
                                            <div className="mt-3 flex items-center justify-between text-xs font-semibold text-[#52765b]">
                                                <span>Progress</span>
                                                <span>{percent}%</span>
                                            </div>
                                            <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-[#eef2ed]">
                                                <div
                                                    className="h-full rounded-full bg-gradient-to-r from-[#7fae87] to-[#355f40] transition-all duration-500"
                                                    style={{ width: `${percent}%` }}
                                                />
                                            </div>
                                            <Link
                                                to={`/student/courses/${enrollment.id}`}
                                                className="mt-3 inline-flex w-full items-center justify-center rounded-full bg-[#355f40] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#2a4d33]"
                                            >
                                                {percent > 0 ? "Continue Learning" : "Start Learning"}
                                            </Link>
                                        </>
                                    )}
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
}
