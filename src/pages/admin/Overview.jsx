import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import * as coursesApi from "../../api/courses.js";
import * as instructorsApi from "../../api/instructors.js";
import * as usersApi from "../../api/users.js";
import * as contactApi from "../../api/contact.js";
import * as platformApi from "../../api/platform.js";
import { useAuth } from "../../context/AuthContext.jsx";
import StatCard from "../../components/StatCard.jsx";
import { LoadingSpinner } from "../../components/Feedback.jsx";

export default function Overview() {
    const { user } = useAuth();
    const [stats, setStats] = useState(null);
    const [pendingCourses, setPendingCourses] = useState([]);
    const [pendingInstructors, setPendingInstructors] = useState([]);
    const [activity, setActivity] = useState([]);

    useEffect(() => {
        Promise.all([
            platformApi.getPlatformStats(),
            coursesApi.listCoursesForAdmin({ status: "pending_review", limit: 5 }),
            instructorsApi.listApplications({ status: "pending", limit: 5 }),
            usersApi.listUsers({ limit: 1 }),
            contactApi.listContactMessages({ status: "new", limit: 5 }),
            platformApi.getRecentActivity(6)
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

    return (
        <div>
            <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#e9f0fc] to-[#dde6fa] p-6 sm:p-8">
                <div className="absolute -right-10 -top-14 h-48 w-48 rounded-full bg-white/40" aria-hidden="true" />
                <div className="absolute bottom-[-2rem] right-28 h-24 w-24 rounded-full bg-white/30" aria-hidden="true" />
                <div className="relative flex flex-wrap items-center justify-between gap-6">
                    <div className="max-w-md">
                        <p className="text-sm font-medium text-[#5b7db1]">Welcome back,</p>
                        <h1 className="mt-1 text-2xl font-bold text-[#1f2b47] sm:text-3xl">{user?.name} 👋</h1>
                        <p className="mt-2 text-sm text-[#5b6b84]">Here's what's happening with your academy today.</p>
                    </div>
                    <div className="relative hidden shrink-0 sm:block" style={{ width: 170 }}>
                        <div className="rounded-lg border-[5px] border-[#1f2b47] bg-white px-4 py-7 shadow-xl">
                            <img src="/mentors-logo.png" alt="" className="mx-auto h-8 w-auto object-contain" />
                        </div>
                        <div className="mx-auto -mt-0.5 h-3 rounded-b-md bg-[#1f2b47]" style={{ width: "114%", marginLeft: "-7%" }} />
                    </div>
                </div>
            </div>

            <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
                <StatCard label="Published courses" value={stats.publishedCourses} icon="📘" color="blue" to="/admin/course-review" />
                <StatCard label="Total users" value={stats.totalUsers} icon="👥" color="teal" />
                <StatCard
                    label="Courses awaiting review"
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

            <div className="mt-6 grid gap-5 lg:grid-cols-2">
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

            <div className="mt-5 grid gap-5 lg:grid-cols-2">
                <div className="rounded-2xl border border-[#e9ebf1] bg-white p-5">
                    <h3 className="mb-3 text-sm font-semibold text-[#1f2b47]">Recent Activity</h3>
                    {activity.length === 0 ? (
                        <p className="py-6 text-center text-sm text-[#8a94a6]">Nothing to show yet.</p>
                    ) : (
                        <ul className="space-y-3.5">
                            {activity.map((item) => (
                                <li key={item.id} className="flex items-start gap-2.5 text-sm">
                                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#3b5bdb]" />
                                    <span className="min-w-0 flex-1 text-[#44546b]">{item.message}</span>
                                    <span className="shrink-0 whitespace-nowrap text-xs text-[#8a94a6]">{timeAgo(item.created_at)}</span>
                                </li>
                            ))}
                        </ul>
                    )}
                </div>

                <div className="relative overflow-hidden rounded-2xl bg-[#1f2b47] p-6 text-white">
                    <span className="absolute -bottom-6 -right-4 text-7xl opacity-10" aria-hidden="true">
                        🎓
                    </span>
                    <h3 className="relative text-lg font-semibold">Grow Your Academy</h3>
                    <p className="relative mt-2 max-w-xs text-sm text-[#b9c3dc]">Manage courses, instructors and students all in one place.</p>
                    <Link
                        to="/admin/course-review"
                        className="relative mt-5 inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-[#1f2b47] transition hover:bg-[#eef1f7]"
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
        <div className={`rounded-2xl border border-[#e9ebf1] bg-white p-5 ${className}`}>
            <div className="mb-3 flex items-center justify-between">
                <h3 className="text-sm font-semibold text-[#1f2b47]">{title}</h3>
                <Link to={to} className="text-xs font-semibold text-[#F69133] hover:text-[#e07f22]">
                    View all →
                </Link>
            </div>
            {hasItems ? (
                <div className="divide-y divide-[#f0f1f5]">{children}</div>
            ) : (
                <div className="py-8 text-center">
                    <span className="grid h-14 w-14 mx-auto place-items-center rounded-full bg-[#eef1f7] text-2xl">{emptyIcon}</span>
                    <p className="mt-3 text-sm font-semibold text-[#1f2b47]">{emptyTitle}</p>
                    {emptySubtitle && <p className="mt-0.5 text-xs text-[#8a94a6]">{emptySubtitle}</p>}
                </div>
            )}
        </div>
    );
}

function Row({ title, subtitle }) {
    return (
        <div className="py-2.5 first:pt-0 last:pb-0">
            <p className="truncate text-sm font-medium text-[#2c3752]">{title}</p>
            <p className="truncate text-xs text-[#8a94a6]">{subtitle}</p>
        </div>
    );
}

function ApplicantRow({ app }) {
    return (
        <div className="flex items-center gap-3 py-2.5 first:pt-0 last:pb-0">
            <div className="grid h-9 w-9 shrink-0 place-items-center overflow-hidden rounded-full bg-[#eef1f8] text-xs font-semibold text-[#4a5a85]">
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
            <span className="shrink-0 rounded-full bg-[#e7edfc] px-2.5 py-1 text-[11px] font-semibold text-[#3b5bdb]">Pending</span>
            <span className="shrink-0 text-xs text-[#8a94a6]">
                {app.created_at ? new Date(app.created_at).toLocaleDateString(undefined, { day: "2-digit", month: "short", year: "numeric" }) : ""}
            </span>
        </div>
    );
}

function timeAgo(dateString) {
    if (!dateString) return "";
    const days = Math.floor((Date.now() - new Date(dateString).getTime()) / 86400000);
    if (days < 1) {
        const hours = Math.floor((Date.now() - new Date(dateString).getTime()) / 3600000);
        return hours < 1 ? "just now" : `${hours} hour${hours > 1 ? "s" : ""} ago`;
    }
    if (days < 30) return `${days} day${days > 1 ? "s" : ""} ago`;
    return new Date(dateString).toLocaleDateString(undefined, { day: "2-digit", month: "short", year: "numeric" });
}
