import { useState } from "react";
import { Link, NavLink, Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import NotificationBell from "../components/NotificationBell.jsx";
import DeveloperCredit from "../components/DeveloperCredit.jsx";

function Icon({ path, className = "h-[18px] w-[18px]" }) {
    return (
        <svg aria-hidden="true" viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
            {path}
        </svg>
    );
}

const ICONS = {
    overview: <Icon path={<><rect x="3" y="3" width="7" height="9" rx="1.5" /><rect x="14" y="3" width="7" height="5" rx="1.5" /><rect x="14" y="12" width="7" height="9" rx="1.5" /><rect x="3" y="16" width="7" height="5" rx="1.5" /></>} />,
    tag: <Icon path={<><path d="M20.59 13.41 11 3.83A2 2 0 0 0 9.59 3.2L4 3a1 1 0 0 0-1 1l.2 5.59a2 2 0 0 0 .62 1.41l9.58 9.59a2 2 0 0 0 2.83 0l4.37-4.37a2 2 0 0 0-.01-2.81Z" /><circle cx="7.5" cy="7.5" r="1" /></>} />,
    review: <Icon path={<><path d="m9 12 2 2 4-4" /><circle cx="12" cy="12" r="9" /></>} />,
    plus: <Icon path={<><path d="M12 5v14" /><path d="M5 12h14" /></>} />,
    instructor: <Icon path={<><circle cx="9" cy="8" r="3.2" /><path d="M3.5 19.5c0-3.5 2.5-5.8 5.5-5.8s5.5 2.3 5.5 5.8" /><path d="m16.5 9 1.6 1.6L21.5 7" /></>} />,
    mail: <Icon path={<><rect x="3" y="5" width="18" height="14" rx="2.2" /><path d="m4 7 8 6 8-6" /></>} />,
    certificate: <Icon path={<><circle cx="12" cy="8" r="5.2" /><path d="m8.5 12.5-1.4 7 4.9-2.6 4.9 2.6-1.4-7" /></>} />,
    quote: <Icon path={<><path d="M7 7h4v4a4 4 0 0 1-4 4v2a6 6 0 0 0 6-6V7Z" /><path d="M15 7h4v4a4 4 0 0 1-4 4v2a6 6 0 0 0 6-6V7Z" /></>} />,
    payment: <Icon path={<><rect x="2.5" y="5" width="19" height="14" rx="2.2" /><path d="M2.5 9.5h19" /><path d="M6 15h4" /></>} />,
    users: <Icon path={<><circle cx="8.5" cy="7.5" r="3.2" /><path d="M2.5 20c0-3.6 2.7-6 6-6s6 2.4 6 6" /><path d="M15.5 5.2a3.2 3.2 0 0 1 0 6.4" /><path d="M17.5 14.3c2.6.4 4 2.6 4 5.7" /></>} />,
    path: <Icon path={<><circle cx="5.5" cy="6" r="2.3" /><circle cx="12" cy="18" r="2.3" /><circle cx="18.5" cy="6" r="2.3" /><path d="M7.4 7.4 10 15.5" /><path d="M16.6 7.4 14 15.5" /></>} />,
    store: <Icon path={<><path d="M3 9.5 4.3 4h15.4L21 9.5" /><path d="M4 9.5h16V20H4Z" /><path d="M9 20v-5h6v5" /></>} />,
    logout: <Icon path={<><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" /><path d="m16 17 5-5-5-5" /><path d="M21 12H9" /></>} />,
    analytics: <Icon path={<><path d="M4 19V9" /><path d="M11 19V4" /><path d="M18 19v-7" /></>} />,
    chevron: <Icon className="h-3.5 w-3.5" path={<path d="m6 9 6 6 6-6" />} />,
    chevronRight: <Icon className="h-4 w-4" path={<path d="m9 6 6 6-6 6" />} />
};

const NAV_GROUPS = [
    {
        items: [
            { to: "/admin", label: "Overview", icon: "overview", end: true }
        ]
    },
    {
        label: "Catalogue",
        items: [
            { to: "/admin/categories", label: "Categories", icon: "tag" },
            { to: "/admin/course-review", label: "Course review", icon: "review" },
            { to: "/admin/learning-paths", label: "Learning paths", icon: "path" },
            { to: "/admin/practice-quizzes", label: "Assessments", icon: "review" },
            { to: "/admin/certificates", label: "Certificates", icon: "certificate" },
            { to: "/admin/missions", label: "Missions", icon: "certificate" },
            { to: "/admin/reviews", label: "Reviews", icon: "quote" }
        ]
    },
    {
        label: "Operations",
        items: [
            { to: "/admin/instructor-applications", label: "Instructor applications", icon: "instructor" },
            { to: "/admin/payments", label: "Payments", icon: "payment" },
            { to: "/admin/refunds", label: "Refunds", icon: "payment" },
            { to: "/admin/testimonials", label: "Testimonials", icon: "quote" },
            { to: "/admin/contact-messages", label: "Contact messages", icon: "mail" },
            { to: "/admin/messages", label: "Messages", icon: "mail" },
            { to: "/admin/discussions", label: "Discussions", icon: "quote" },
            { to: "/admin/users", label: "Users", icon: "users" }
        ]
    },
    {
        label: "Reports",
        items: [
            { to: "/admin/reports/enrollments", label: "Enrollments", icon: "analytics" },
            { to: "/admin/reports/revenue", label: "Revenue", icon: "payment" },
            { to: "/admin/reports/course-performance", label: "Course performance", icon: "review" },
            { to: "/admin/reports/students", label: "Students", icon: "users" },
            { to: "/admin/reports/instructors", label: "Instructors", icon: "instructor" }
        ]
    }
];

function NavItem({ item, onClick }) {
    return (
        <NavLink
            to={item.to}
            end={item.end}
            onClick={onClick}
            className={({ isActive }) =>
                `group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition ${
                    isActive ? "bg-[#2541a8] font-bold text-white" : "font-bold text-[#69776c] hover:bg-[#f5f8f3] hover:text-[#365a3e]"
                }`
            }
        >
            {({ isActive }) => (
                <>
                    <span className="shrink-0">{ICONS[item.icon]}</span>
                    <span className="truncate">{item.label}</span>
                    {isActive && <span className="ml-auto shrink-0">{ICONS.chevronRight}</span>}
                </>
            )}
        </NavLink>
    );
}

export default function AdminLayout() {
    const { user, logout } = useAuth();
    const [menuOpen, setMenuOpen] = useState(false);
    const [profileOpen, setProfileOpen] = useState(false);
    const closeMenu = () => setMenuOpen(false);

    const sidebarContent = (
        <>
            <div className="flex h-[4.5rem] items-center justify-between border-b border-[#e9eee7] px-5">
                <Link to="/" onClick={closeMenu} className="inline-flex items-center gap-2">
                    <img src="/mentors-logo.png" alt="Mentors Academia" className="h-12 w-auto object-contain" />
                </Link>
                <button onClick={closeMenu} aria-label="Close menu" className="grid h-9 w-9 place-items-center rounded-lg text-xl text-[#758277] lg:hidden">
                    ×
                </button>
            </div>
            <nav className="flex-1 space-y-5 overflow-y-auto px-3 py-5">
                {NAV_GROUPS.map((group, index) => (
                    <div key={group.label || `ungrouped-${index}`}>
                        {group.label && (
                            <p className="mb-2 px-3 text-[10px] font-bold uppercase tracking-[.16em] text-[#8c998d]">{group.label}</p>
                        )}
                        <div className="space-y-1">
                            {group.items.map((item) => (
                                <NavItem key={item.to} item={item} onClick={closeMenu} />
                            ))}
                        </div>
                    </div>
                ))}
            </nav>
            <div className="border-t border-[#e9eee7] p-3">
                <Link
                    to="/"
                    className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-[#69776c] transition hover:bg-[#f5f8f3] hover:text-[#365a3e]"
                >
                    <span className="shrink-0">{ICONS.store}</span>
                    View public website
                </Link>
                <button
                    onClick={logout}
                    className="mt-1 flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-[#69776c] transition hover:bg-[#f5f8f3] hover:text-[#365a3e]"
                >
                    <span className="shrink-0">{ICONS.logout}</span>
                    Log out
                </button>
                <div className="relative mt-2 overflow-hidden rounded-2xl bg-[#eef2fb] px-3 pb-2 pt-4 text-center">
                    <img src="/assets/illustrations/books-cap.png" alt="" className="relative mx-auto h-16 w-auto object-contain" />
                </div>
                <DeveloperCredit className="mt-3 justify-center text-[10px] text-[#8a968b]" />
            </div>
        </>
    );

    return (
        <div className="min-h-screen bg-[#f6f7fa] lg:flex">
            <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col border-r border-[#e6ebe4] bg-[#f9fbf8] lg:flex">{sidebarContent}</aside>

            {menuOpen && (
                <div className="fixed inset-0 z-40 lg:hidden">
                    <button onClick={closeMenu} aria-label="Close navigation" className="absolute inset-0 bg-[#193126]/35 backdrop-blur-[2px]" />
                    <aside className="relative flex h-full w-[min(19rem,85vw)] flex-col border-r border-[#e6ebe4] bg-[#f9fbf8] shadow-2xl">{sidebarContent}</aside>
                </div>
            )}

            <div className="min-w-0 flex-1 lg:ml-64">
                <header className="sticky top-0 z-20 flex h-[4.5rem] items-center justify-between border-b border-[#e7eaf0] bg-white px-4 sm:px-6 lg:px-9">
                    <div className="flex min-w-0 items-center gap-3">
                        <button
                            onClick={() => setMenuOpen(true)}
                            aria-label="Open navigation"
                            className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-[#e4e7ec] text-lg text-[#44546b] lg:hidden"
                        >
                            ☰
                        </button>
                        <div className="min-w-0">
                            <p className="hidden text-[10px] font-semibold uppercase tracking-[.16em] text-[#8a94a6] sm:block">Mentors Academia</p>
                            <h1 className="truncate text-sm font-semibold text-[#1f2b47] sm:mt-0.5 sm:text-base">Admin dashboard</h1>
                        </div>
                    </div>
                    <div className="flex items-center gap-2 sm:gap-3">
                        <NotificationBell to="/admin/notifications" />
                        <div className="relative">
                            <button
                                onClick={() => setProfileOpen((v) => !v)}
                                className="flex items-center gap-2 rounded-full border border-[#e4e7ec] py-1.5 pl-1.5 pr-3 text-sm font-semibold text-[#2c3752] hover:bg-[#f7f8fa]"
                            >
                                <span className="grid h-8 w-8 place-items-center overflow-hidden rounded-full bg-[#eef1f7] text-xs font-bold text-[#44546b]">
                                    {user?.avatarUrl ? <img src={user.avatarUrl} alt="" className="h-full w-full object-cover" /> : user?.name?.charAt(0).toUpperCase()}
                                </span>
                                <span className="hidden max-w-32 truncate sm:inline">{user?.name}</span>
                                {ICONS.chevron}
                            </button>
                            {profileOpen && (
                                <>
                                    <button aria-label="Close menu" onClick={() => setProfileOpen(false)} className="fixed inset-0 z-40 cursor-default" />
                                    <div className="absolute right-0 z-50 mt-2 w-48 overflow-hidden rounded-2xl border border-[#e7eaf0] bg-white py-1.5 shadow-xl">
                                        <Link to="/admin/profile" onClick={() => setProfileOpen(false)} className="block px-4 py-2.5 text-sm text-[#2c3752] hover:bg-[#f7f8fa]">
                                            Profile
                                        </Link>
                                        <button onClick={logout} className="block w-full px-4 py-2.5 text-left text-sm text-rose-600 hover:bg-rose-50">
                                            Log out
                                        </button>
                                    </div>
                                </>
                            )}
                        </div>
                    </div>
                </header>
                <main className="admin-page min-h-[calc(100vh-4.5rem)] px-4 py-5 sm:px-6 sm:py-7 lg:px-9 lg:py-9">
                    <div className="mx-auto w-full max-w-7xl">
                        <Outlet />
                    </div>
                </main>
            </div>
        </div>
    );
}
