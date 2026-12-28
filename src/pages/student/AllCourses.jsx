import { Link } from "react-router-dom";
import usePaginatedList from "../../hooks/usePaginatedList.js";
import { listMyEnrollments } from "../../api/enrollments.js";
import Pagination from "../../components/Pagination.jsx";
import PageHeader from "../../components/PageHeader.jsx";
import { LoadingSpinner, ErrorState, EmptyState } from "../../components/Feedback.jsx";
import CourseTopicTile from "../../components/CourseTopicTile.jsx";
import DateRangeFilter from "../../components/DateRangeFilter.jsx";
import SearchFilterBar, { FilterIconButton, useFilterToggle } from "../../components/FilterPanel.jsx";

const STATUS_LABEL = {
    pending: "Pending approval",
    approved: "In progress",
    completed: "Completed",
    rejected: "Rejected",
    cancelled: "Cancelled",
    waitlisted: "Waitlisted"
};

/**
 * The full, filterable, paginated version of the enrolled-courses list -
 * separate from the dashboard (MyCourses.jsx), which only shows a quick
 * overview. Reached via "View All Courses" on the dashboard.
 */
export default function AllCourses() {
    const { data, pagination, isLoading, error, params, setPage, setLimit, setFilter, refetch } = usePaginatedList(
        listMyEnrollments,
        {}
    );
    const [filtersOpen, setFiltersOpen] = useFilterToggle();

    if (isLoading) return <LoadingSpinner />;
    if (error) return <ErrorState message={error} onRetry={refetch} />;

    return (
        <div>
            <PageHeader title="All My Courses" subtitle="Every course you've enrolled in, with search and filters." />

            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                <Link to="/student" className="text-sm font-semibold text-[#355f40] hover:underline">
                    ← Back to dashboard
                </Link>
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
                                <option value="waitlisted">Waitlisted</option>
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
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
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
            <Pagination pagination={pagination} onPageChange={setPage} onLimitChange={setLimit} />
        </div>
    );
}
