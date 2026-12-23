import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import * as coursesApi from "../../api/courses.js";
import * as instructorsApi from "../../api/instructors.js";
import * as usersApi from "../../api/users.js";
import * as contactApi from "../../api/contact.js";
import * as platformApi from "../../api/platform.js";
import { useAuth } from "../../context/AuthContext.jsx";
import StatCard from "../../components/StatCard.jsx";
import MiniCalendar from "../../components/MiniCalendar.jsx";
import { LoadingSpinner } from "../../components/Feedback.jsx";

const ACTIVITY_DISPLAY_LIMIT = 8;

export default function Overview() {
    const { user } = useAuth();
    const [stats, setStats] = useState(null);
    const [pendingCourses, setPendingCourses] = useState([]);
    const [pendingInstructors, setPendingInstructors] = useState([]);
    const [activity, setActivity] = useState([]);
    const [activityFilter, setActivityFilter] = useState("All");

    useEffect(() => {
        Promise.all([
            platformApi.getPlatformStats(),
            coursesApi.listCoursesForAdmin({ status: "pending_review", limit: 5 }),
            instructorsApi.listApplications({ status: "pending", limit: 5 }),
            usersApi.listUsers({ limit: 1 }),
            contactApi.listContactMessages({ status: "new", limit: 5 }),
            platformApi.getRecentActivity(30)
        ]).then(([platform, courses, instructors, users, messages, recentActivity]) => {
            setStats({
                publishedCourses: platform.publishedCourses,
                pendingCourses: courses.pagination.totalRecords,
                pendingInstructors: instructors.pagination.totalRecords,
                unreadMessages: messages.pagination.totalRecords,
                totalUsers: users.pagination.totalRecords
            });
            setPendingCourses(courses.data);
            setPendingInstructors(instructors.data);
            setActivity(recentActivity);
        });
    }, []);

    if (!stats) return <LoadingSpinner />;

    const activityCategories = ["All", ...new Set(activity.map((item) => item.category).filter(Boolean))];
    const filteredActivity = (activityFilter === "All" ? activity : activity.filter((item) => item.category === activityFilter)).slice(
        0,
        ACTIVITY_DISPLAY_LIMIT
    );

    return (
        <div>
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                <div>
                    <h1 className="text-lg font-bold text-[#1f2b47]">Welcome back, {user?.name} 👋</h1>
                    <p className="text-xs text-[#8a94a6]">Here's what's happening with your academy today.</p>
                </div>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
                <StatCard label="Published courses" value={stats.publishedCourses} icon="📘" color="blue" to="/admin/course-review" />
                <StatCard label="Total users" value={stats.totalUsers} icon="👥" color="teal" to="/admin/users" />
                <StatCard
                    label="Awaiting review"
                    value={stats.pendingCourses}
                    icon="⏳"
                    color="purple"
                    subtext={stats.pendingCourses > 0 ? "waiting on you" : undefined}
                    to="/admin/course-review"
                />
                <StatCard
                    label="Instructor applications"
                    value={stats.pendingInstructors}
                    icon="🎓"
                    color="orange"
                    subtext={stats.pendingInstructors > 0 ? "waiting on you" : undefined}
                    to="/admin/instructor-applications"
                />
                <StatCard
                    label="Unread messages"
                    value={stats.unreadMessages}
                    icon="✉️"
                    color="green"
                    subtext={stats.unreadMessages > 0 ? "waiting on you" : undefined}
                    to="/admin/contact-messages"
                />
            </div>

            <div className="mt-4 grid gap-3 lg:grid-cols-2">
                <Panel
                    title="Courses pending review"
                    to="/admin/course-review"
                    emptyIcon="🔍"
                    emptyTitle="Nothing waiting for review"
                    emptySubtitle="All courses are up to date!"
                >
                    {pendingCourses.map((course) => (
                        <Row key={course.id} title={course.title} subtitle={`by ${course.instructor_name}`} />
                    ))}
                </Panel>

                <Panel
                    title="Instructor applications"
                    to="/admin/instructor-applications"
                    emptyIcon="🎓"
                    emptyTitle="No pending applications"
                    emptySubtitle="You're all caught up!"
                >
                    {pendingInstructors.map((app) => (
                        <ApplicantRow key={app.id} app={app} />
                    ))}
                </Panel>
            </div>

            <div className="mt-3 grid gap-3 lg:grid-cols-3">
                <MiniCalendar />

                <div className="rounded-xl border border-[#e9ebf1] bg-white p-3.5">
                    <div className="mb-2 flex items-center justify-between gap-2">
                        <h3 className="text-xs font-bold uppercase tracking-wide text-[#8a94a6]">Recent activity</h3>
                        {activityCategories.length > 1 && (
                            <select
                                value={activityFilter}
                                onChange={(e) => setActivityFilter(e.target.value)}
                                aria-label="Filter recent activity"
                                className="rounded-md border border-[#e9ebf1] bg-[#fafbfc] px-1.5 py-0.5 text-[11px] font-semibold text-[#44546b] outline-none"
                            >
                                {activityCategories.map((cat) => (
                                    <option key={cat} value={cat}>
                                        {cat}
                                    </option>
                                ))}
                            </select>
                        )}
                    </div>
                    {filteredActivity.length === 0 ? (
                        <p className="py-5 text-center text-sm text-[#8a94a6]">Nothing to show yet.</p>
                    ) : (
                        <ul className="space-y-2.5">
                            {filteredActivity.map((item) => (
                                <li key={item.id} className="flex items-start gap-2 text-sm">
                                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#2541a8]" />
                                    <span className="min-w-0 flex-1 text-[#44546b]">{item.message}</span>
                                    <span className="shrink-0 whitespace-nowrap text-xs text-[#8a94a6]">{formatDateTime(item.created_at)}</span>
                                </li>
                            ))}
                        </ul>
                    )}
                </div>

                <div className="relative overflow-hidden rounded-xl bg-[#1f2b47] p-4 text-white">
                    <span className="absolute -bottom-5 -right-3 text-6xl opacity-10" aria-hidden="true">
                        🎓
                    </span>
                    <h3 className="relative text-sm font-semibold">Grow Your Academy</h3>
                    <p className="relative mt-1 max-w-xs text-xs text-[#b9c3dc]">Manage courses, instructors and students all in one place.</p>
                    <Link
                        to="/admin/course-review"
                        className="relative mt-3 inline-flex items-center gap-2 rounded-full bg-white px-4 py-1.5 text-xs font-semibold text-[#1f2b47] transition hover:bg-[#eef1f7]"
                    >
                        Get Started →
                    </Link>
                </div>
            </div>
        </div>
    );
}

function Panel({ title, children, to, emptyIcon, emptyTitle, emptySubtitle, className = "" }) {
    const hasItems = Array.isArray(children) ? children.length > 0 : Boolean(children);
    return (
        <div className={`rounded-xl border border-[#e9ebf1] bg-white p-3.5 ${className}`}>
            <div className="mb-2 flex items-center justify-between">
                <h3 className="text-xs font-bold uppercase tracking-wide text-[#8a94a6]">{title}</h3>
                <Link to={to} className="text-xs font-semibold text-[#F69133] hover:text-[#e07f22]">
                    View all →
                </Link>
            </div>
            {hasItems ? (
                <div className="divide-y divide-[#f0f1f5]">{children}</div>
            ) : (
                <div className="py-6 text-center">
                    <span className="grid h-11 w-11 mx-auto place-items-center rounded-full bg-[#eef1f7] text-lg">{emptyIcon}</span>
                    <p className="mt-2 text-sm font-semibold text-[#1f2b47]">{emptyTitle}</p>
                    {emptySubtitle && <p className="mt-0.5 text-xs text-[#8a94a6]">{emptySubtitle}</p>}
                </div>
            )}
        </div>
    );
}

function Row({ title, subtitle }) {
    return (
        <div className="py-2 first:pt-0 last:pb-0">
            <p className="truncate text-sm font-medium text-[#2c3752]">{title}</p>
            <p className="truncate text-xs text-[#8a94a6]">{subtitle}</p>
        </div>
    );
}

function ApplicantRow({ app }) {
    return (
        <div className="flex items-center gap-2.5 py-2 first:pt-0 last:pb-0">
            <div className="grid h-7 w-7 shrink-0 place-items-center overflow-hidden rounded-full bg-[#eef1f8] text-[11px] font-semibold text-[#4a5a85]">
                {app.applicant_avatar_url ? (
                    <img src={app.applicant_avatar_url} alt="" className="h-full w-full object-cover" />
                ) : (
                    app.applicant_name?.charAt(0).toUpperCase()
                )}
            </div>
            <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium text-[#2c3752]">{app.applicant_name}</p>
                <p className="truncate text-xs text-[#8a94a6]">{app.qualification || app.applicant_email}</p>
            </div>
            <span className="shrink-0 rounded-full bg-[#e7edfc] px-2 py-0.5 text-[10px] font-semibold text-[#2541a8]">Pending</span>
            <span className="shrink-0 text-xs text-[#8a94a6]">
                {app.created_at ? new Date(app.created_at).toLocaleDateString(undefined, { day: "2-digit", month: "short" }) : ""}
            </span>
        </div>
    );
}

function formatDateTime(dateString) {
    if (!dateString) return "";
    return new Date(dateString).toLocaleString(undefined, {
        day: "2-digit",
        month: "short",
        hour: "2-digit",
        minute: "2-digit"
    });
}
