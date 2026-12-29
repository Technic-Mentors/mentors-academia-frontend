import { useState } from "react";
import { Link, NavLink, Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import NotificationBell from "../components/NotificationBell.jsx";
import DeveloperCredit from "../components/DeveloperCredit.jsx";
import { AdminPageHeaderProvider, useAdminHeaderValue } from "./AdminPageHeaderContext.jsx";

function Icon({ path, className = "h-[14px] w-[14px]" }) {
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
    chevronRight: <Icon className="h-3.5 w-3.5" path={<path d="m9 6 6 6-6 6" />} />,
    chevronLeft: <Icon className="h-3.5 w-3.5" path={<path d="m15 6-6 6 6 6" />} />,
    menu: <Icon className="h-5 w-5" path={<><path d="M4 7h16" /><path d="M4 12h16" /><path d="M4 17h16" /></>} />
};

const SIDEBAR_COLLAPSED_KEY = "admin-sidebar-collapsed";

const NAV_GROUPS = [
    {
        items: [{ to: "/admin", label: "Overview", icon: "overview", end: true }]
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

function NavItem({ item, onClick, collapsed }) {
    return (
        <NavLink
            to={item.to}
            end={item.end}
            onClick={onClick}
            title={item.label}
            className={({ isActive }) =>
                `group flex min-h-[23px] min-w-0 items-center gap-2.5 rounded-md px-2.5 py-1.5 text-[12.5px] font-semibold leading-tight transition justify-center ${
                    collapsed ? "" : "amd:justify-start"
                } ${isActive ? "bg-[#2740a8] text-white" : "text-[#5b6478] hover:bg-[#eef0f6] hover:text-[#1f2a47]"}`
            }
        >
            {({ isActive }) => (
                <>
                    <span className="shrink-0">{ICONS[item.icon]}</span>
                    <span className={collapsed ? "sr-only" : "sr-only min-w-0 truncate amd:not-sr-only"}>{item.label}</span>
                    {isActive && <span className={`ml-auto shrink-0 ${collapsed ? "hidden" : "hidden amd:inline"}`}>{ICONS.chevronRight}</span>}
                </>
            )}
        </NavLink>
    );
}

function SidebarContent({ closeMenu, logout, fullLabels = false, collapsed = false, onToggleCollapsed }) {
    const labelClass = fullLabels ? "truncate" : collapsed ? "sr-only" : "sr-only truncate amd:not-sr-only";
    const groupLabelClass = fullLabels ? "" : collapsed ? "sr-only" : "sr-only amd:not-sr-only";
    return (
        <>
            <div className="flex h-[46px] shrink-0 items-center justify-between border-b border-[#e3e6ee] px-3">
                <Link to="/" onClick={closeMenu} className="inline-flex min-w-0 items-center gap-2">
                    <img src="/mentors-logo.png" alt="Mentors Academia" className="h-7 w-auto shrink-0 object-contain" />
                </Link>
                {onToggleCollapsed && (
                    <button
                        onClick={onToggleCollapsed}
                        aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
                        title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
                        className="hidden amd:grid h-6 w-6 shrink-0 place-items-center rounded-md border border-[#e3e6ee] text-[#5b6478] hover:bg-[#eef0f6] hover:text-[#1f2a47]"
                    >
                        {collapsed ? ICONS.chevronRight : ICONS.chevronLeft}
                    </button>
                )}
            </div>
            <nav className="flex-1 space-y-4 overflow-y-auto px-2 py-4">
                {NAV_GROUPS.map((group, index) => (
                    <div key={group.label || `ungrouped-${index}`}>
                        {group.label && (
                            <p className={`mb-1.5 px-2.5 text-[10px] font-bold uppercase tracking-[.1em] text-[#8a94a6] ${groupLabelClass}`}>
                                {group.label}
                            </p>
                        )}
                        <div className="space-y-1">
                            {group.items.map((item) => (
                                <NavItem key={item.to} item={item} onClick={closeMenu} collapsed={!fullLabels && collapsed} />
                            ))}
                        </div>
                    </div>
                ))}
            </nav>
            <div className="space-y-1 border-t border-[#e3e6ee] p-2">
                <Link
                    to="/"
                    title="View public website"
                    className={`flex min-h-[23px] min-w-0 items-center gap-2.5 rounded-md px-2.5 py-1.5 text-[12.5px] font-semibold leading-tight text-[#5b6478] transition hover:bg-[#eef0f6] hover:text-[#1f2a47] justify-center ${collapsed ? "" : "amd:justify-start"}`}
                >
                    <span className="shrink-0">{ICONS.store}</span>
                    <span className={`min-w-0 ${labelClass}`}>View public website</span>
                </Link>
                <button
                    onClick={logout}
                    title="Log out"
                    className={`flex min-h-[23px] w-full min-w-0 items-center gap-2.5 rounded-md px-2.5 py-1.5 text-[12.5px] font-semibold leading-tight text-[#5b6478] transition hover:bg-[#eef0f6] hover:text-[#1f2a47] justify-center ${collapsed ? "" : "amd:justify-start"}`}
                >
                    <span className="shrink-0">{ICONS.logout}</span>
                    <span className={`min-w-0 ${labelClass}`}>Log out</span>
                </button>
                <DeveloperCredit className={`mt-1 justify-center text-[10px] text-[#8a94a6] ${fullLabels ? "" : collapsed ? "sr-only" : "sr-only amd:not-sr-only amd:flex"}`} />
            </div>
        </>
    );
}

function AdminTopbar({ onOpenMenu }) {
    const { user, logout } = useAuth();
    const [profileOpen, setProfileOpen] = useState(false);
    const header = useAdminHeaderValue();

    return (
        <header className="sticky top-0 z-20 flex h-[46px] shrink-0 items-center justify-between gap-3 border-b border-[#e3e6ee] bg-white px-3 sm:px-4">
            <div className="flex min-w-0 items-center gap-2.5">
                <button
                    onClick={onOpenMenu}
                    aria-label="Open navigation"
                    className="grid h-8 w-8 shrink-0 place-items-center rounded-md border border-[#e3e6ee] text-[#1f2a47] sm:hidden"
                >
                    {ICONS.menu}
                </button>
                <div className="min-w-0 leading-tight">
                    <p className="truncate text-[15px] font-bold text-[#1f2a47]">{header?.title || "Admin dashboard"}</p>
                    {(header?.breadcrumb?.length > 0 || header?.description) && (
                        <p className="hidden truncate text-[11px] text-[#5b6478] sm:block">
                            {header.breadcrumb?.map((b) => b.label).join(" / ")}
                            {header.breadcrumb?.length > 0 && header.description ? " — " : ""}
                            {header.description}
                        </p>
                    )}
                </div>
            </div>
            <div className="flex shrink-0 items-center gap-2">
                <NotificationBell to="/admin/notifications" />
                <div className="relative">
                    <button
                        onClick={() => setProfileOpen((v) => !v)}
                        className="flex items-center gap-1.5 rounded-md border border-[#e3e6ee] py-1 pl-1 pr-2 text-[12.5px] font-semibold text-[#1f2a47] hover:bg-[#f5f6fa]"
                    >
                        <span className="grid h-6 w-6 place-items-center overflow-hidden rounded-full bg-[#eef0f6] text-[10px] font-bold text-[#424b66]">
                            {user?.avatarUrl ? <img src={user.avatarUrl} alt="" className="h-full w-full object-cover" /> : user?.name?.charAt(0).toUpperCase()}
                        </span>
                        <span className="hidden max-w-32 truncate sm:inline">{user?.name}</span>
                        {ICONS.chevron}
                    </button>
                    {profileOpen && (
                        <>
                            <button aria-label="Close menu" onClick={() => setProfileOpen(false)} className="fixed inset-0 z-40 cursor-default" />
                            <div className="absolute right-0 z-50 mt-1.5 w-44 overflow-hidden rounded-lg border border-[#e3e6ee] bg-white py-1 shadow-xl">
                                <Link to="/admin/profile" onClick={() => setProfileOpen(false)} className="block px-3 py-2 text-[12.5px] text-[#1f2a47] hover:bg-[#f5f6fa]">
                                    Profile
                                </Link>
                                <button onClick={logout} className="block w-full px-3 py-2 text-left text-[12.5px] text-rose-600 hover:bg-rose-50">
                                    Log out
                                </button>
                            </div>
                        </>
                    )}
                </div>
            </div>
        </header>
    );
}

export default function AdminLayout() {
    const { logout } = useAuth();
    const [menuOpen, setMenuOpen] = useState(false);
    const [collapsed, setCollapsed] = useState(() => localStorage.getItem(SIDEBAR_COLLAPSED_KEY) === "true");
    const closeMenu = () => setMenuOpen(false);
    const toggleCollapsed = () => {
        setCollapsed((value) => {
            const next = !value;
            localStorage.setItem(SIDEBAR_COLLAPSED_KEY, String(next));
            return next;
        });
    };

    return (
        <AdminPageHeaderProvider>
            <div className="min-h-screen bg-[#f5f6fa] sm:flex">
                {/* Above 640px: a real sidebar, icon-only until 1000px, full labels from 1000px up -
                    unless manually collapsed, which keeps it icon-only past 1000px too. */}
                <aside className={`sticky top-0 hidden h-screen w-12 shrink-0 flex-col border-r border-[#e3e6ee] bg-white sm:flex ${collapsed ? "" : "amd:w-[184px]"}`}>
                    <SidebarContent closeMenu={closeMenu} logout={logout} collapsed={collapsed} onToggleCollapsed={toggleCollapsed} />
                </aside>

                {/* 640px and below: off-canvas drawer opened from the topbar's menu button. */}
                {menuOpen && (
                    <div className="fixed inset-0 z-40 sm:hidden">
                        <button onClick={closeMenu} aria-label="Close navigation" className="absolute inset-0 bg-[#1f2a47]/35" />
                        <aside className="relative flex h-full w-[min(15rem,82vw)] flex-col border-r border-[#e3e6ee] bg-white shadow-2xl">
                            <SidebarContent closeMenu={closeMenu} logout={logout} fullLabels />
                        </aside>
                    </div>
                )}

                <div className="min-w-0 flex-1">
                    <AdminTopbar onOpenMenu={() => setMenuOpen(true)} />
                    <main className="admin-page min-h-[calc(100vh-46px)] px-[14px] py-[10px]">
                        <div className="mx-auto w-full max-w-7xl">
                            <Outlet />
                        </div>
                    </main>
                </div>
            </div>
        </AdminPageHeaderProvider>
    );
}
