import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import usePaginatedList from "../../hooks/usePaginatedList.js";
import { listMyCourses, getMyCourseStats } from "../../api/courses.js";
import Pagination from "../../components/Pagination.jsx";
import Pill from "../../components/Pill.jsx";
import { LoadingSpinner, ErrorState, EmptyState } from "../../components/Feedback.jsx";
import Button from "../../components/Button.jsx";
import StatCard from "../../components/StatCard.jsx";
import CourseTopicTile from "../../components/CourseTopicTile.jsx";
import Icon from "../../components/Icon.jsx";
import DateRangeFilter from "../../components/DateRangeFilter.jsx";
import SearchFilterBar, { FilterIconButton, useFilterToggle } from "../../components/FilterPanel.jsx";

const STATUS_TONE = {
    draft: "neutral",
    pending_review: "warning",
    published: "success",
    rejected: "danger",
    archived: "neutral"
};

export default function InstructorMyCourses() {
    const [search, setSearch] = useState("");
    const [stats, setStats] = useState(null);
    const [filtersOpen, setFiltersOpen] = useFilterToggle();
    const { data, pagination, isLoading, error, params, setPage, setLimit, setFilter, refetch } = usePaginatedList(
        listMyCourses,
        {}
    );

    useEffect(() => {
        getMyCourseStats().then(setStats);
    }, []);

    useEffect(() => {
        const timer = setTimeout(() => setFilter("search", search.trim() || undefined), 350);
        return () => clearTimeout(timer);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [search]);

    return (
        <div>
            <div className="fade-up relative mb-5 flex items-center justify-between gap-4 overflow-hidden rounded-2xl border border-[#e7ece5] bg-gradient-to-br from-[#eef6ef] to-[#dff0e1] px-5 py-4 sm:px-7 sm:py-5">
                <div className="min-w-0">
                    <h2 className="text-2xl font-semibold tracking-tight text-[#26392e]">Manage Your Courses</h2>
                    <p className="mt-1 text-sm text-[#52664f]">Create, update and track your courses with ease.</p>
                    <Link to="/instructor/courses/new" className="mt-4 inline-block">
                        <Button>+ Create New Course</Button>
                    </Link>
                </div>
                <img src="/assets/illustrations/become-an-instructor.png" alt="" className="hidden h-32 w-auto shrink-0 object-contain sm:block" />
            </div>

            {stats && (
                <div className="mb-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
                    <StatCard
                        label="Total courses"
                        value={stats.total}
                        icon={<Icon name="book" />}
                        color="blue"
                        active={!params.status}
                        onClick={() => {
                            setFilter("status", undefined);
                            setFiltersOpen(true);
                        }}
                    />
                    <StatCard
                        label="Published"
                        value={stats.published}
                        icon={<Icon name="checkCircle" />}
                        color="green"
                        active={params.status === "published"}
                        onClick={() => {
                            setFilter("status", "published");
                            setFiltersOpen(true);
                        }}
                    />
                    <StatCard
                        label="Pending review"
                        value={stats.pendingReview}
                        icon={<Icon name="clock" />}
                        color="purple"
                        subtext={stats.pendingReview > 0 ? "waiting on admin" : undefined}
                        active={params.status === "pending_review"}
                        onClick={() => {
                            setFilter("status", "pending_review");
                            setFiltersOpen(true);
                        }}
                    />
                    <StatCard
                        label="Total students"
                        value={stats.totalStudents}
                        icon={<Icon name="graduationCap" />}
                        color="orange"
                        onClick={() => document.getElementById("your-courses")?.scrollIntoView({ behavior: "smooth" })}
                    />
                </div>
            )}

            <div id="your-courses" className="mb-4 flex flex-wrap items-center justify-between gap-3 scroll-mt-6">
                <div>
                    <p className="text-xs font-bold uppercase tracking-[.18em] text-[#71927b]">Your courses</p>
                    <h2 className="mt-2 text-2xl font-semibold tracking-tight text-[#26392e]">My courses</h2>
                    <p className="mt-1 text-sm text-[#7b877d]">Everything you've created, whatever stage it's at.</p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                    <input
                        className="w-40 rounded-full border border-[#dfe7de] bg-white px-4 py-2 text-sm text-[#536656] outline-none placeholder:text-[#9aa89b] focus:border-[#9ab59b]"
                        placeholder="Search your courses..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        aria-label="Search my courses"
                    />
                    <FilterIconButton open={filtersOpen} onClick={() => setFiltersOpen((v) => !v)} />
                </div>
            </div>

            <div className="mb-4">
                <SearchFilterBar
                    open={filtersOpen}
                    filters={
                        <>
                            <select
                                aria-label="Filter by status"
                                value={params.status || ""}
                                onChange={(event) => setFilter("status", event.target.value || undefined)}
                                className="rounded-full border border-[#dfe7de] bg-white px-3 py-1.5 text-sm font-medium text-[#536656] outline-none focus:border-[#9ab59b]"
                            >
                                <option value="">All statuses</option>
                                <option value="draft">Draft</option>
                                <option value="pending_review">Pending review</option>
                                <option value="published">Published</option>
                                <option value="rejected">Needs changes</option>
                                <option value="archived">Archived</option>
                            </select>
                            <DateRangeFilter dateFrom={params.dateFrom} dateTo={params.dateTo} onChange={setFilter} />
                        </>
                    }
                />
            </div>

            {isLoading && <LoadingSpinner />}
            {error && <ErrorState message={error} onRetry={refetch} />}
            {!isLoading && !error && data.length === 0 && <EmptyState title="No courses found" subtitle="Try another search or create your first course." />}

            {!isLoading && !error && data.length > 0 && (
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {data.map((course) => (
                        <Link
                            key={course.id}
                            to={`/instructor/courses/${course.slug}`}
                            className="block overflow-hidden rounded-2xl border border-[#e7ece5] bg-white transition hover:-translate-y-0.5 hover:border-[#c7d6c6] hover:shadow-md hover:shadow-[#1f2e22]/5"
                        >
                            <CourseTopicTile course={course} className="h-28 w-full" />
                            <div className="p-4">
                                <div className="flex items-start justify-between gap-2">
                                    <p className="truncate font-semibold text-[#26392e]">{course.title}</p>
                                    <Pill tone={STATUS_TONE[course.status]}>{course.status.replaceAll("_", " ")}</Pill>
                                </div>
                                <p className="mt-1 text-xs text-[#8a948b]">{course.category_name}</p>
                                <p className="mt-2 flex items-center gap-1 text-xs font-medium text-[#6c7f6e]">
                                    <Icon name="graduationCap" className="h-3.5 w-3.5" />
                                    {course.student_count ?? 0} student{course.student_count === 1 ? "" : "s"}
                                </p>
                                <div className="mt-3 flex items-center justify-between border-t border-[#f0f2ef] pt-3 text-xs font-semibold text-[#52765b]">
                                    <span>Manage course</span>
                                    <Icon name="chevronRight" className="h-3.5 w-3.5" />
                                </div>
                            </div>
                        </Link>
                    ))}
                </div>
            )}

            <div className="mt-4">
                <Pagination pagination={pagination} onPageChange={setPage} onLimitChange={setLimit} />
            </div>
        </div>
    );
}
