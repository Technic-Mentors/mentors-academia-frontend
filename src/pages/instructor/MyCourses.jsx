import { useState } from "react";
import { Link } from "react-router-dom";
import usePaginatedList from "../../hooks/usePaginatedList.js";
import { listMyCourses } from "../../api/courses.js";
import Pagination from "../../components/Pagination.jsx";
import Pill from "../../components/Pill.jsx";
import { LoadingSpinner, ErrorState, EmptyState } from "../../components/Feedback.jsx";
import Button from "../../components/Button.jsx";
import { inputClass } from "../../components/FormField.jsx";

const STATUS_TONE = {
    draft: "neutral",
    pending_review: "warning",
    published: "success",
    rejected: "danger",
    archived: "neutral"
};

export default function InstructorMyCourses() {
    const [search, setSearch] = useState("");
    const { data, pagination, isLoading, error, params, setPage, setLimit, setFilter, refetch } = usePaginatedList(
        listMyCourses,
        {}
    );

    const runSearch = () => setFilter("search", search.trim() || undefined);

    return (
        <div>
            <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
                <div>
                    <p className="text-xs font-bold uppercase tracking-[.18em] text-[#71927b]">Your courses</p>
                    <h2 className="mt-2 text-2xl font-semibold tracking-tight text-[#26392e]">My courses</h2>
                    <p className="mt-1 text-sm text-[#7b877d]">Everything you've created, whatever stage it's at.</p>
                </div>
                <Link to="/instructor/courses/new">
                    <Button>+ New course</Button>
                </Link>
            </div>

            <div className="mb-4 flex flex-wrap gap-2">
                <input
                    className={`${inputClass} max-w-xs`}
                    placeholder="Search your courses..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && runSearch()}
                    onBlur={runSearch}
                    aria-label="Search my courses"
                />
                <select
                    aria-label="Filter by status"
                    value={params.status || ""}
                    onChange={(event) => setFilter("status", event.target.value || undefined)}
                    className="rounded-full border border-[#dfe7de] bg-white px-4 py-2.5 text-sm font-medium text-[#536656] outline-none focus:border-[#9ab59b]"
                >
                    <option value="">All statuses</option>
                    <option value="draft">Draft</option>
                    <option value="pending_review">Pending review</option>
                    <option value="published">Published</option>
                    <option value="rejected">Needs changes</option>
                    <option value="archived">Archived</option>
                </select>
            </div>

            {isLoading && <LoadingSpinner />}
            {error && <ErrorState message={error} onRetry={refetch} />}
            {!isLoading && !error && data.length === 0 && <EmptyState title="No courses found" subtitle="Try another search or create your first course." />}

            {!isLoading && !error && data.length > 0 && (
                <div className="overflow-hidden rounded-2xl border border-[#e7ece5] bg-white">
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
