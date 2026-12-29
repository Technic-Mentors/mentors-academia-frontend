import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import * as coursesApi from "../../api/courses.js";
import * as instructorsApi from "../../api/instructors.js";
import * as usersApi from "../../api/users.js";
import * as contactApi from "../../api/contact.js";
import * as platformApi from "../../api/platform.js";
import { apiErrorMessage } from "../../api/client.js";
import { useAuth } from "../../context/AuthContext.jsx";
import AdminStatCard from "../../components/admin/AdminStatCard.jsx";
import MiniCalendar from "../../components/MiniCalendar.jsx";
import DateRangeFilter from "../../components/DateRangeFilter.jsx";
import TrendChart, { BarChart } from "../../components/TrendChart.jsx";
import { LoadingSpinner, ErrorState } from "../../components/Feedback.jsx";
import Icon from "../../components/Icon.jsx";
import { useAdminPageHeader } from "../../layouts/AdminPageHeaderContext.jsx";

const ACTIVITY_DISPLAY_LIMIT = 8;

const STATUS_COLOR = {
    published: "#059669",
    pending_review: "#f59e0b",
    rejected: "#f43f5e",
    draft: "#94a3b8",
    archived: "#94a3b8"
};

const STATUS_LABEL = {
    published: "Published",
    pending_review: "Pending review",
    rejected: "Rejected",
    draft: "Draft",
    archived: "Archived"
};

function formatDay(day) {
    return new Date(day).toLocaleDateString(undefined, { day: "2-digit", month: "short" });
}

export default function Overview() {
    const { user } = useAuth();
    useAdminPageHeader({ title: `Welcome back, ${user?.name || ""}`, description: "Manage your platform, track progress and grow your academy." });
    const [stats, setStats] = useState(null);
    const [pendingCourses, setPendingCourses] = useState([]);
    const [pendingInstructors, setPendingInstructors] = useState([]);
    const [activity, setActivity] = useState([]);
    const [activityFilter, setActivityFilter] = useState("All");
    const [analyticsRange, setAnalyticsRange] = useState({ dateFrom: undefined, dateTo: undefined });
    const [analytics, setAnalytics] = useState(null);
    const [analyticsError, setAnalyticsError] = useState("");

    const loadAnalytics = () => {
        setAnalyticsError("");
        platformApi
            .getAnalyticsTrends(analyticsRange)
            .then(setAnalytics)
            .catch((err) => setAnalyticsError(apiErrorMessage(err)));
    };

    useEffect(loadAnalytics, [analyticsRange]);

    const setAnalyticsFilter = (key, value) => setAnalyticsRange((r) => ({ ...r, [key]: value }));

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
        <div className="space-y-3">
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5">
                <AdminStatCard label="Published courses" value={stats.publishedCourses} icon={<Icon name="book" />} color="blue" to="/admin/course-review" />
                <AdminStatCard label="Total users" value={stats.totalUsers} icon={<Icon name="users" />} color="teal" to="/admin/users" />
                <AdminStatCard label="Awaiting review" value={stats.pendingCourses} icon={<Icon name="clock" />} color="purple" to="/admin/course-review" />
                <AdminStatCard label="Instructor applications" value={stats.pendingInstructors} icon={<Icon name="graduationCap" />} color="orange" to="/admin/instructor-applications" />
                <AdminStatCard label="Unread messages" value={stats.unreadMessages} icon={<Icon name="mail" />} color="green" to="/admin/contact-messages" />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-[11px] font-bold uppercase tracking-wide text-[#5b6478]">Analytics</h2>
                <DateRangeFilter dateFrom={analyticsRange.dateFrom} dateTo={analyticsRange.dateTo} onChange={setAnalyticsFilter} />
            </div>

            {analyticsError ? (
                <ErrorState message={analyticsError} onRetry={loadAnalytics} />
            ) : !analytics ? (
                <LoadingSpinner />
            ) : (
                <>
                    <div className="grid gap-2 lg:grid-cols-3">
                        <div className="rounded-lg border border-[#e3e6ee] bg-white p-3">
                            <h3 className="mb-2 text-[11px] font-bold uppercase tracking-wide text-[#5b6478]">Enrollments</h3>
                            <TrendChart data={analytics.enrollmentTrend.map((d) => ({ ...d, day: formatDay(d.day) }))} xKey="day" yKey="count" color="#2740a8" />
                        </div>
                        <div className="rounded-lg border border-[#e3e6ee] bg-white p-3">
                            <h3 className="mb-2 text-[11px] font-bold uppercase tracking-wide text-[#5b6478]">Revenue</h3>
                            <TrendChart
                                data={analytics.revenueTrend.map((d) => ({ ...d, day: formatDay(d.day) }))}
                                xKey="day"
                                yKey="revenue"
                                color="#f59032"
                                formatValue={(v) => `Rs. ${Number(v).toLocaleString()}`}
                            />
                        </div>
                        <div className="rounded-lg border border-[#e3e6ee] bg-white p-3">
                            <h3 className="mb-2 text-[11px] font-bold uppercase tracking-wide text-[#5b6478]">Top courses</h3>
                            <BarChart data={analytics.topCourses} labelKey="title" valueKey="student_count" colorFor={() => "#2740a8"} />
                        </div>
                    </div>

                    <div className="rounded-lg border border-[#e3e6ee] bg-white p-3">
                        <h3 className="mb-2 text-[11px] font-bold uppercase tracking-wide text-[#5b6478]">Courses by status</h3>
                        <BarChart
                            data={analytics.statusBreakdown.map((d) => ({ ...d, label: STATUS_LABEL[d.status] || d.status }))}
                            labelKey="label"
                            valueKey="count"
                            colorFor={(d) => STATUS_COLOR[d.status] || "#94a3b8"}
                        />
                    </div>
                </>
            )}

            <div className="grid gap-2 lg:grid-cols-3">
                <div className="space-y-2">
                    <Panel
                        title="Courses pending review"
                        to="/admin/course-review"
                        emptyIcon={<Icon name="search" />}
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
                        emptyIcon={<Icon name="graduationCap" />}
                        emptyTitle="No pending applications"
                        emptySubtitle="You're all caught up!"
                    >
                        {pendingInstructors.map((app) => (
                            <ApplicantRow key={app.id} app={app} />
                        ))}
                    </Panel>

                    <div className="relative overflow-hidden rounded-lg bg-[#1f2a47] p-3 text-white">
                        <img src="/assets/admin/grow-your-academy-rocket.png" alt="" className="absolute -bottom-2 -right-2 h-20 w-auto opacity-90" aria-hidden="true" />
                        <h3 className="relative text-[12.5px] font-bold">Grow Your Academy</h3>
                        <p className="relative mt-1 max-w-xs text-[11px] text-[#b9c3dc]">Manage courses, instructors and students all in one place.</p>
                        <Link
                            to="/admin/course-review"
                            className="relative mt-2 inline-flex items-center gap-1.5 rounded-md bg-white px-3 py-1 text-[11px] font-bold text-[#1f2a47] transition hover:bg-[#eef1f7]"
                        >
                            Get Started →
                        </Link>
                    </div>
                </div>

                <MiniCalendar />

                <div className="rounded-lg border border-[#e3e6ee] bg-white p-3">
                    <div className="mb-2 flex items-center justify-between gap-2">
                        <h3 className="text-[11px] font-bold uppercase tracking-wide text-[#5b6478]">Recent activity</h3>
                        {activityCategories.length > 1 && (
                            <select
                                value={activityFilter}
                                onChange={(e) => setActivityFilter(e.target.value)}
                                aria-label="Filter recent activity"
                                className="rounded-md border border-[#e3e6ee] bg-[#f5f6fa] px-1.5 py-0.5 text-[11px] font-semibold text-[#1f2a47] outline-none"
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
                        <p className="py-5 text-center text-[12.5px] text-[#5b6478]">Nothing to show yet.</p>
                    ) : (
                        <ul className="space-y-2">
                            {filteredActivity.map((item) => (
                                <li key={item.id} className="flex items-start gap-2 text-[12.5px]">
                                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#2740a8]" />
                                    <span className="min-w-0 flex-1 text-[#1f2a47]">{item.message}</span>
                                    <span className="shrink-0 whitespace-nowrap text-[11px] text-[#5b6478]">{formatDateTime(item.created_at)}</span>
                                </li>
                            ))}
                        </ul>
                    )}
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
