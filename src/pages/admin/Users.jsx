import { useEffect, useState } from "react";
import usePaginatedList from "../../hooks/usePaginatedList.js";
import * as usersApi from "../../api/users.js";
import { LoadingSpinner, ErrorState, EmptyState } from "../../components/Feedback.jsx";
import Pagination from "../../components/Pagination.jsx";
import Breadcrumbs from "../../components/Breadcrumbs.jsx";
import Pill from "../../components/Pill.jsx";
import DateRangeFilter from "../../components/DateRangeFilter.jsx";
import SearchFilterBar, { FilterIconButton, useFilterToggle } from "../../components/FilterPanel.jsx";

const ROLE_TONE = { student: "neutral", instructor: "success", admin: "warning", super_admin: "danger" };

export default function AdminUsers() {
    const [search, setSearch] = useState("");
    const [filtersOpen, setFiltersOpen] = useFilterToggle();
    const { data, pagination, isLoading, error, params, setPage, setLimit, setFilter, refetch } = usePaginatedList(usersApi.listUsers, {});

    useEffect(() => {
        const timer = setTimeout(() => setFilter("search", search.trim() || undefined), 350);
        return () => clearTimeout(timer);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [search]);

    if (error) return <ErrorState message={error} onRetry={refetch} />;

    return (
        <div>
            <Breadcrumbs items={[{ label: "Dashboard", to: "/admin" }, { label: "Users" }]} />
            <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
                <div>
                    <h2 className="text-2xl font-semibold tracking-tight text-[#1f2b47]">Users</h2>
                    <p className="mt-1 text-sm text-[#6b7589]">Everyone registered on Mentors Academia - students, instructors, and admins.</p>
                </div>
                <div className="flex items-center gap-2">
                    <input
                        className="w-48 rounded-full border border-[#e4e7ec] bg-white px-4 py-2 text-sm text-[#44546b] outline-none placeholder:text-[#a0aaa0] focus:border-[#F69133]"
                        placeholder="Search by name or email..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        aria-label="Search users"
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
                                aria-label="Filter by role"
                                value={params.role || ""}
                                onChange={(e) => setFilter("role", e.target.value || undefined)}
                                className="rounded-full border border-[#e4e7ec] bg-white px-3 py-1.5 text-sm font-medium text-[#44546b] outline-none focus:border-[#F69133]"
                            >
                                <option value="">All roles</option>
                                <option value="student">Student</option>
                                <option value="instructor">Instructor</option>
                                <option value="admin">Admin</option>
                                <option value="super_admin">Super admin</option>
                            </select>
                            <DateRangeFilter dateFrom={params.dateFrom} dateTo={params.dateTo} onChange={setFilter} />
                        </>
                    }
                />
            </div>

            {isLoading ? (
                <LoadingSpinner />
            ) : data.length === 0 ? (
                <EmptyState title="No users found" subtitle="Try a different search or role filter." />
            ) : (
                <div className="overflow-x-auto rounded-xl border border-[#e9ebf1] bg-white">
                    <table className="w-full min-w-[640px] text-left text-sm">
                        <thead>
                            <tr className="border-b border-[#f0f1f5] bg-[#fafbfc] text-xs font-semibold uppercase tracking-wide text-[#8a94a6]">
                                <th className="px-5 py-3">User</th>
                                <th className="px-5 py-3">Role</th>
                                <th className="px-5 py-3">Joined</th>
                            </tr>
                        </thead>
                        <tbody>
                            {data.map((u) => (
                                <tr key={u.id} className="border-b border-[#f0f1f5] last:border-0 hover:bg-[#fafbfc]">
                                    <td className="px-5 py-4">
                                        <div className="flex items-center gap-3">
                                            <div className="grid h-9 w-9 shrink-0 place-items-center overflow-hidden rounded-full bg-[#eef1f8] text-xs font-semibold text-[#4a5a85]">
                                                {u.avatarUrl ? (
                                                    <img src={u.avatarUrl} alt="" className="h-full w-full object-cover" />
                                                ) : (
                                                    u.name?.charAt(0).toUpperCase()
                                                )}
                                            </div>
                                            <div className="min-w-0">
                                                <p className="truncate font-semibold text-[#2c3752]">{u.name}</p>
                                                <p className="truncate text-xs text-[#8a94a6]">{u.email}</p>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-5 py-4">
                                        <Pill tone={ROLE_TONE[u.role] || "neutral"}>{u.role?.replaceAll("_", " ")}</Pill>
                                    </td>
                                    <td className="px-5 py-4 text-[#6b7589]">{u.createdAt ? new Date(u.createdAt).toLocaleDateString() : "—"}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
            <Pagination pagination={pagination} onPageChange={setPage} onLimitChange={setLimit} />
        </div>
    );
}
