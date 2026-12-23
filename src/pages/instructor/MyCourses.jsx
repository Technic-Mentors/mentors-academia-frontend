import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import usePaginatedList from "../../hooks/usePaginatedList.js";
import { listMyCourses } from "../../api/courses.js";
import Pagination from "../../components/Pagination.jsx";
import Pill from "../../components/Pill.jsx";
import { LoadingSpinner, ErrorState, EmptyState } from "../../components/Feedback.jsx";
import Button from "../../components/Button.jsx";
import StatCard from "../../components/StatCard.jsx";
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
        Promise.all([
            listMyCourses({ limit: 1 }),
            listMyCourses({ limit: 1, status: "published" }),
            listMyCourses({ limit: 1, status: "pending_review" }),
            listMyCourses({ limit: 1, status: "draft" })
        ]).then(([total, published, pending, draft]) => {
            setStats({
                total: total.pagination.totalRecords,
                published: published.pagination.totalRecords,
                pending: pending.pagination.totalRecords,
                draft: draft.pagination.totalRecords
            });
        });
    }, []);

    useEffect(() => {
        const timer = setTimeout(() => setFilter("search", search.trim() || undefined), 350);
        return () => clearTimeout(timer);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [search]);

    return (
        <div>
            {stats && (
                <div className="mb-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
                    <StatCard
                        label="Total courses"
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
                        label="Published"
                        value={stats.published}
                        icon="✅"
                        color="green"
                        active={params.status === "published"}
                        onClick={() => {
                            setFilter("status", "published");
                            setFiltersOpen(true);
                        }}
                    />
                    <StatCard
                        label="Pending review"
                        value={stats.pending}
                        icon="⏳"
                        color="purple"
                        subtext={stats.pending > 0 ? "waiting on admin" : undefined}
                        active={params.status === "pending_review"}
                        onClick={() => {
                            setFilter("status", "pending_review");
                            setFiltersOpen(true);
                        }}
                    />
                    <StatCard
                        label="Drafts"
                        value={stats.draft}
                        icon="📝"
                        color="orange"
                        active={params.status === "draft"}
                        onClick={() => {
                            setFilter("status", "draft");
                            setFiltersOpen(true);
                        }}
                    />
                </div>
            )}

            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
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
                    <Link to="/instructor/courses/new">
                        <Button>+ New course</Button>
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
                <div className="overflow-hidden rounded-xl border border-[#e7ece5] bg-white">
                    {data.map((course) => (
                        <Link
                            key={course.id}
                            to={`/instructor/courses/${course.slug}`}
                            className="flex items-center justify-between gap-3 border-b border-[#f0f2ef] p-4 last:border-0 hover:bg-[#fafbf8] sm:p-5"
                        >
                            <div className="min-w-0">
                                <p className="truncate font-semibold text-[#344638]">{course.title}</p>
                                <p className="mt-1 text-sm text-[#7b877d]">{course.category_name}</p>
                            </div>
                            <Pill tone={STATUS_TONE[course.status]}>{course.status.replaceAll("_", " ")}</Pill>
                        </Link>
                    ))}
                </div>
            )}

            <Pagination pagination={pagination} onPageChange={setPage} onLimitChange={setLimit} />
        </div>
    );
}
