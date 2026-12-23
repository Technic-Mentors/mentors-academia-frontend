import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import usePaginatedList from "../../hooks/usePaginatedList.js";
import { listMyEnrollments } from "../../api/enrollments.js";
import { listMyCertificates } from "../../api/certificates.js";
import { useAuth } from "../../context/AuthContext.jsx";
import Pagination from "../../components/Pagination.jsx";
import { LoadingSpinner, ErrorState, EmptyState } from "../../components/Feedback.jsx";
import GamificationWidget from "../../components/GamificationWidget.jsx";
import StatCard from "../../components/StatCard.jsx";
import DateRangeFilter from "../../components/DateRangeFilter.jsx";
import SearchFilterBar, { FilterIconButton, useFilterToggle } from "../../components/FilterPanel.jsx";
import { courseGradient } from "../../utils/courseThumbnail.js";

const STATUS_LABEL = {
    pending: "Pending approval",
    approved: "In progress",
    completed: "Completed",
    rejected: "Rejected",
    cancelled: "Cancelled"
};

export default function MyCourses() {
    const { user } = useAuth();
    const { data, pagination, isLoading, error, params, setPage, setLimit, setFilter, refetch } = usePaginatedList(
        listMyEnrollments,
        {}
    );
    const [stats, setStats] = useState(null);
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
        });
    }, []);

    if (isLoading) return <LoadingSpinner />;
    if (error) return <ErrorState message={error} onRetry={refetch} />;

    return (
        <div>
            <div className="mb-5 flex items-center justify-between gap-4 rounded-2xl bg-[#fdf6e9] p-5 sm:p-6">
                <div>
                    <h1 className="text-xl font-bold text-[#2d3b2f] sm:text-2xl">Welcome back, {user?.name?.split(" ")[0] || "there"}! 👋</h1>
                    <p className="mt-1 text-sm text-[#6b7a6d]">Keep learning. You're doing great!</p>
                </div>
                <span className="hidden text-5xl sm:block" aria-hidden="true">📚</span>
            </div>

            {stats && (
                <div className="mb-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
                    <StatCard
                        label="Enrolled courses"
                        value={stats.total}
                        icon="📚"
                        color="blue"
                        active={!params.status}
                        onClick={() => {
                            setFilter("status", undefined);
                            setFiltersOpen(true);
                        }}
                    />
                    <StatCard
                        label="In progress"
                        value={stats.inProgress}
                        icon="⏳"
                        color="purple"
                        active={params.status === "approved"}
                        onClick={() => {
                            setFilter("status", "approved");
                            setFiltersOpen(true);
                        }}
                    />
                    <StatCard
                        label="Completed"
                        value={stats.completed}
                        icon="✅"
                        color="green"
                        active={params.status === "completed"}
                        onClick={() => {
                            setFilter("status", "completed");
                            setFiltersOpen(true);
                        }}
                    />
                    <StatCard label="Certificates" value={stats.certificates} icon="🎓" color="orange" to="/student/certificates" />
                </div>
            )}

            <GamificationWidget />

            <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
                <h2 className="text-lg font-semibold text-[#344638]">My Enrolled Courses</h2>
                <FilterIconButton open={filtersOpen} onClick={() => setFiltersOpen((v) => !v)} />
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
                <EmptyState title="No courses found" subtitle="Try a different filter, or explore the catalogue to enroll in your first course." />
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
                                        <div className={`grid h-full w-full place-items-center bg-gradient-to-br text-3xl ${courseGradient(enrollment.course_id)}`}>
                                            <span className="opacity-90">📚</span>
                                        </div>
                                    )}
                                    {enrollment.status === "completed" && (
                                        <span className="absolute right-2 top-2 rounded-full bg-[#355f40] px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-white shadow">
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
                                                className="mt-3 inline-flex w-full items-center justify-center rounded-full bg-[#244438] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#315b47]"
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
            <Pagination pagination={pagination} onPageChange={setPage} onLimitChange={setLimit} />
        </div>
    );
}
