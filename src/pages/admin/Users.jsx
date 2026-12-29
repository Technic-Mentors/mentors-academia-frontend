import { useEffect, useState } from "react";
import usePaginatedList from "../../hooks/usePaginatedList.js";
import useListStats from "../../hooks/useListStats.js";
import * as usersApi from "../../api/users.js";
import { apiErrorMessage } from "../../api/client.js";
import { useAuth } from "../../context/AuthContext.jsx";
import { useToast } from "../../context/ToastContext.jsx";
import { LoadingSpinner, ErrorState, EmptyState } from "../../components/Feedback.jsx";
import Pagination from "../../components/Pagination.jsx";
import Breadcrumbs from "../../components/Breadcrumbs.jsx";
import Pill from "../../components/Pill.jsx";
import ConfirmDialog from "../../components/ConfirmDialog.jsx";
import { adminInputClass } from "../../components/FormField.jsx";
import DateRangeFilter from "../../components/DateRangeFilter.jsx";
import StatCard from "../../components/StatCard.jsx";
import Icon from "../../components/Icon.jsx";

const ROLE_TONE = { student: "neutral", instructor: "success", admin: "warning", super_admin: "danger" };

export default function AdminUsers() {
    const { user: me } = useAuth();
    const toast = useToast();
    const isSuperAdmin = me?.role === "super_admin";
    const [search, setSearch] = useState("");
    const { data, pagination, isLoading, error, params, setPage, setLimit, setFilter, refetch } = usePaginatedList(usersApi.listUsers, {});
    const roleStats = useListStats(usersApi.listUsers, ["student", "instructor", "admin", "super_admin"], { dateFrom: params.dateFrom, dateTo: params.dateTo }, "role");
    const [deleteTarget, setDeleteTarget] = useState(null);
    const [deleting, setDeleting] = useState(false);

    const changeRole = async (id, role) => {
        try {
            await usersApi.changeUserRole(id, role);
            toast.success("Role updated");
            refetch();
        } catch (err) {
            toast.error(apiErrorMessage(err));
        }
    };

    const confirmDelete = async () => {
        setDeleting(true);
        try {
            await usersApi.deleteUserAccount(deleteTarget.id);
            setDeleteTarget(null);
            refetch();
        } catch (err) {
            toast.error(apiErrorMessage(err));
        } finally {
            setDeleting(false);
        }
    };

    useEffect(() => {
        const timer = setTimeout(() => setFilter("search", search.trim() || undefined), 350);
        return () => clearTimeout(timer);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [search]);

    if (error) return <ErrorState message={error} onRetry={refetch} />;

    return (
        <div>
            <Breadcrumbs items={[{ label: "Dashboard", to: "/admin" }, { label: "Users" }]} />
            <div className="mb-4">
                <h2 className="text-lg font-bold text-[#1f2b47]">Users</h2>
                <p className="mt-0.5 text-xs text-[#6b7589]">Everyone registered on Mentors Academia - students, instructors, and admins.</p>
            </div>

            {roleStats && (
                <div className="mb-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
                    <StatCard label="Total users" value={roleStats.total} icon={<Icon name="users" />} color="blue" />
                    <StatCard label="Students" value={roleStats.student} icon={<Icon name="graduationCap" />} color="teal" />
                    <StatCard label="Instructors" value={roleStats.instructor} icon={<Icon name="book" />} color="purple" />
                    <StatCard label="Admins" value={roleStats.admin + roleStats.super_admin} icon={<Icon name="lock" />} color="orange" />
                </div>
            )}

            <div className="mb-4 flex flex-wrap items-center gap-2">
                <input
                    className="min-w-0 flex-1 rounded-full border border-[#e4e7ec] bg-white px-4 py-2 text-sm text-[#44546b] outline-none placeholder:text-[#a0aaa0] focus:border-[#F69133] sm:max-w-xs"
                    placeholder="Search by name or email..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    aria-label="Search users"
                />
                <select
                    aria-label="Filter by role"
                    value={params.role || ""}
                    onChange={(e) => setFilter("role", e.target.value || undefined)}
                    className="rounded-full border border-[#e4e7ec] bg-white px-3 py-2 text-sm font-medium text-[#44546b] outline-none focus:border-[#F69133]"
                >
                    <option value="">All roles</option>
                    <option value="student">Student</option>
                    <option value="instructor">Instructor</option>
                    <option value="admin">Admin</option>
                    <option value="super_admin">Super admin</option>
                </select>
                <DateRangeFilter dateFrom={params.dateFrom} dateTo={params.dateTo} onChange={setFilter} />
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
                                {isSuperAdmin && <th className="px-5 py-3 text-right">Actions</th>}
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
                                    {isSuperAdmin && (
                                        <td className="px-5 py-4 text-right">
                                            {u.id === me.id ? (
                                                <span className="text-xs text-[#8a94a6]">You</span>
                                            ) : (
                                                <div className="flex items-center justify-end gap-2">
                                                    <select
                                                        value={u.role}
                                                        onChange={(e) => changeRole(u.id, e.target.value)}
                                                        className={`${adminInputClass} w-32 py-1.5 text-xs`}
                                                        aria-label={`Change role for ${u.name}`}
                                                    >
                                                        <option value="student">Student</option>
                                                        <option value="instructor">Instructor</option>
                                                        <option value="admin">Admin</option>
                                                        <option value="super_admin">Super admin</option>
                                                    </select>
                                                    <button onClick={() => setDeleteTarget(u)} className="text-xs font-semibold text-rose-600 hover:underline">
                                                        Delete
                                                    </button>
                                                </div>
                                            )}
                                        </td>
                                    )}
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
            <Pagination pagination={pagination} onPageChange={setPage} onLimitChange={setLimit} />

            <ConfirmDialog
                tone="admin"
                open={Boolean(deleteTarget)}
                onClose={() => setDeleteTarget(null)}
                onConfirm={confirmDelete}
                busy={deleting}
                title="Delete this user?"
                description={deleteTarget ? `"${deleteTarget.name}"'s account will be permanently deleted. This cannot be undone.` : ""}
                confirmLabel="Delete"
            />
        </div>
    );
}
