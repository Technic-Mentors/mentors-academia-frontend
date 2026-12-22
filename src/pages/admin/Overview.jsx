import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import * as coursesApi from "../../api/courses.js";
import * as instructorsApi from "../../api/instructors.js";
import * as usersApi from "../../api/users.js";
import * as contactApi from "../../api/contact.js";
import * as platformApi from "../../api/platform.js";
import StatCard from "../../components/StatCard.jsx";
import { LoadingSpinner } from "../../components/Feedback.jsx";

export default function Overview() {
    const [stats, setStats] = useState(null);
    const [pendingCourses, setPendingCourses] = useState([]);
    const [pendingInstructors, setPendingInstructors] = useState([]);
    const [recentMessages, setRecentMessages] = useState([]);

    useEffect(() => {
        Promise.all([
            platformApi.getPlatformStats(),
            coursesApi.listCoursesForAdmin({ status: "pending_review", limit: 5 }),
            instructorsApi.listApplications({ status: "pending", limit: 5 }),
            usersApi.listUsers({ limit: 1 }),
            contactApi.listContactMessages({ status: "new", limit: 5 })
        ]).then(([platform, courses, instructors, users, messages]) => {
            setStats({
                publishedCourses: platform.publishedCourses,
                pendingCourses: courses.pagination.totalRecords,
                pendingInstructors: instructors.pagination.totalRecords,
                unreadMessages: messages.pagination.totalRecords,
                totalUsers: users.pagination.totalRecords
            });
            setPendingCourses(courses.data);
            setPendingInstructors(instructors.data);
            setRecentMessages(messages.data);
        });
    }, []);

    if (!stats) return <LoadingSpinner />;

    return (
        <div>
            <div className="mb-6">
                <p className="text-xs font-bold uppercase tracking-[.18em] text-[#8a94a6]">Mentors Academia</p>
                <h2 className="mt-2 text-2xl font-semibold tracking-tight text-[#1f2b47]">Admin overview</h2>
                <p className="mt-1 text-sm text-[#6b7589]">A snapshot of what needs your attention right now.</p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
                <StatCard label="Published courses" value={stats.publishedCourses} icon="◧" to="/admin/course-review" />
                <StatCard label="Total users" value={stats.totalUsers} icon="◉" />
                <StatCard
                    label="Courses awaiting review"
                    value={stats.pendingCourses}
                    icon="⏳"
                    tone={stats.pendingCourses > 0 ? "highlight" : "default"}
                    subtext="waiting on you"
                    to="/admin/course-review"
                />
                <StatCard
                    label="Instructor applications"
                    value={stats.pendingInstructors}
                    icon="✦"
                    tone={stats.pendingInstructors > 0 ? "highlight" : "default"}
                    subtext="waiting on you"
                    to="/admin/instructor-applications"
                />
                <StatCard
                    label="Unread messages"
                    value={stats.unreadMessages}
                    icon="✉"
                    tone={stats.unreadMessages > 0 ? "highlight" : "default"}
                    subtext="waiting on you"
                    to="/admin/contact-messages"
                />
            </div>

            <div className="mt-6 grid gap-5 lg:grid-cols-2">
                <Panel title="Courses pending review" emptyLabel="Nothing waiting for review" to="/admin/course-review">
                    {pendingCourses.map((course) => (
                        <Row key={course.id} title={course.title} subtitle={`by ${course.instructor_name}`} />
                    ))}
                </Panel>

                <Panel title="Instructor applications" emptyLabel="No pending applications" to="/admin/instructor-applications">
                    {pendingInstructors.map((app) => (
                        <Row key={app.id} title={app.applicant_name} subtitle={app.qualification || app.applicant_email} />
                    ))}
                </Panel>

                <Panel title="Recent contact messages" emptyLabel="No unread messages" to="/admin/contact-messages" className="lg:col-span-2">
                    {recentMessages.map((message) => (
                        <Row key={message.id} title={message.subject || "No subject"} subtitle={`${message.name} · ${message.email}`} />
                    ))}
                </Panel>
            </div>
        </div>
    );
}

function Panel({ title, children, emptyLabel, to, className = "" }) {
    const hasItems = Array.isArray(children) ? children.length > 0 : Boolean(children);
    return (
        <div className={`rounded-2xl border border-[#e9ebf1] bg-white p-5 ${className}`}>
            <div className="mb-3 flex items-center justify-between">
                <h3 className="text-sm font-semibold text-[#1f2b47]">{title}</h3>
                <Link to={to} className="text-xs font-semibold text-[#F69133] hover:text-[#e07f22]">
                    View all →
                </Link>
            </div>
            {hasItems ? <div className="divide-y divide-[#f0f1f5]">{children}</div> : <p className="py-6 text-center text-sm text-[#8a94a6]">{emptyLabel}</p>}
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
