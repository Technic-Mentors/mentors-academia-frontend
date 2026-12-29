import { useEffect, useState } from "react";
import { Link, NavLink, Outlet, useSearchParams } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import NotificationBell from "../components/NotificationBell.jsx";
import DeveloperCredit from "../components/DeveloperCredit.jsx";
import { InstructorPageHeaderProvider, useInstructorHeaderValue } from "./InstructorPageHeaderContext.jsx";

function Icon({ path, className = "h-[14px] w-[14px]" }) {
    return (
        <svg aria-hidden="true" viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
            {path}
        </svg>
    );
}

const ICONS = {
    courses: <Icon path={<><rect x="3" y="4" width="18" height="16" rx="2.2" /><path d="M3 9h18" /><path d="M8 4v16" /></>} />,
    plus: <Icon path={<><path d="M12 5v14" /><path d="M5 12h14" /></>} />,
    cash: <Icon path={<><rect x="2.5" y="6" width="19" height="12" rx="2" /><circle cx="12" cy="12" r="3" /><path d="M6 10v4" /><path d="M18 10v4" /></>} />,
    mail: <Icon path={<><rect x="3" y="5" width="18" height="14" rx="2.2" /><path d="m4 7 8 6 8-6" /></>} />,
    profile: <Icon path={<><circle cx="12" cy="8.2" r="3.6" /><path d="M4.2 20c.9-4 3.8-6.3 7.8-6.3S19 16 19.8 20" /></>} />,
    store: <Icon path={<><path d="M3 9.5 4.3 4h15.4L21 9.5" /><path d="M4 9.5h16V20H4Z" /><path d="M9 20v-5h6v5" /></>} />,
    logout: <Icon path={<><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" /><path d="m16 17 5-5-5-5" /><path d="M21 12H9" /></>} />,
    chevron: <Icon className="h-3.5 w-3.5" path={<path d="m6 9 6 6 6-6" />} />,
    chevronRight: <Icon className="h-3.5 w-3.5" path={<path d="m9 6 6 6-6 6" />} />,
    chevronLeft: <Icon className="h-3.5 w-3.5" path={<path d="m15 6-6 6 6 6" />} />,
    menu: <Icon className="h-5 w-5" path={<><path d="M4 7h16" /><path d="M4 12h16" /><path d="M4 17h16" /></>} />,
    search: <Icon className="h-4 w-4" path={<><circle cx="11" cy="11" r="7" /><path d="m21 21-4.3-4.3" /></>} />
};

const SIDEBAR_COLLAPSED_KEY = "instructor-sidebar-collapsed";

const NAV_GROUPS = [
    { items: [{ to: "/instructor", label: "My courses", icon: "courses", end: true }] },
    {
        label: "Workspace",
        items: [
            { to: "/instructor/courses/new", label: "New course", icon: "plus" },
            { to: "/instructor/earnings", label: "Earnings", icon: "cash" },
            { to: "/instructor/messages", label: "Messages", icon: "mail" }
        ]
    },
    { items: [{ to: "/instructor/profile", label: "Profile", icon: "profile" }] }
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
                } ${isActive ? "bg-[#244438] text-white" : "text-[#52684f] hover:bg-[#eaf2e8] hover:text-[#1f2e22]"}`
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
            <div className="flex h-[46px] shrink-0 items-center justify-between border-b border-[#e3e8e2] px-3">
                <Link to="/" onClick={closeMenu} className="inline-flex min-w-0 items-center gap-2">
                    <img src="/mentors-logo.png" alt="Mentors Academia" className="h-7 w-auto shrink-0 object-contain" />
                </Link>
                {onToggleCollapsed && (
                    <button
                        onClick={onToggleCollapsed}
                        aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
                        title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
                        className="hidden amd:grid h-6 w-6 shrink-0 place-items-center rounded-md border border-[#e3e8e2] text-[#52684f] hover:bg-[#eaf2e8] hover:text-[#1f2e22]"
                    >
                        {collapsed ? ICONS.chevronRight : ICONS.chevronLeft}
                    </button>
                )}
            </div>
            <nav className="flex-1 space-y-4 overflow-y-auto px-2 py-4">
                {NAV_GROUPS.map((group, index) => (
                    <div key={group.label || `ungrouped-${index}`}>
                        {group.label && (
                            <p className={`mb-1.5 px-2.5 text-[10px] font-bold uppercase tracking-[.1em] text-[#8c998d] ${groupLabelClass}`}>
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
            <div className="space-y-1 border-t border-[#e3e8e2] p-2">
                <Link
                    to="/"
                    title="View public website"
                    className={`flex min-h-[23px] min-w-0 items-center gap-2.5 rounded-md px-2.5 py-1.5 text-[12.5px] font-semibold leading-tight text-[#52684f] transition hover:bg-[#eaf2e8] hover:text-[#1f2e22] justify-center ${collapsed ? "" : "amd:justify-start"}`}
                >
                    <span className="shrink-0">{ICONS.store}</span>
                    <span className={`min-w-0 ${labelClass}`}>View public website</span>
                </Link>
                <button
                    onClick={logout}
                    title="Log out"
                    className={`flex min-h-[23px] w-full min-w-0 items-center gap-2.5 rounded-md px-2.5 py-1.5 text-[12.5px] font-semibold leading-tight text-[#52684f] transition hover:bg-[#eaf2e8] hover:text-[#1f2e22] justify-center ${collapsed ? "" : "amd:justify-start"}`}
                >
                    <span className="shrink-0">{ICONS.logout}</span>
                    <span className={`min-w-0 ${labelClass}`}>Log out</span>
                </button>
                <DeveloperCredit className={`mt-1 justify-center text-[10px] text-[#8c998d] ${fullLabels ? "" : collapsed ? "sr-only" : "sr-only amd:not-sr-only amd:flex"}`} />
            </div>
        </>
    );
}

function InstructorTopbar({ onOpenMenu, search, onSearchChange }) {
    const { user, logout } = useAuth();
    const [profileOpen, setProfileOpen] = useState(false);
    const header = useInstructorHeaderValue();

    return (
        <header className="sticky top-0 z-20 flex h-[46px] shrink-0 items-center justify-between gap-3 border-b border-[#e3e8e2] bg-white px-3 sm:px-4">
            <div className="flex min-w-0 items-center gap-2.5">
                <button
                    onClick={onOpenMenu}
                    aria-label="Open navigation"
                    className="grid h-8 w-8 shrink-0 place-items-center rounded-md border border-[#e3e8e2] text-[#1f2e22] sm:hidden"
                >
                    {ICONS.menu}
                </button>
                <div className="min-w-0 leading-tight">
                    <p className="truncate text-[15px] font-bold text-[#1f2e22]">{header?.title || "Instructor dashboard"}</p>
                    {header?.description && <p className="hidden truncate text-[11px] text-[#657368] sm:block">{header.description}</p>}
                </div>
            </div>
            <div className="flex min-w-0 flex-1 items-center justify-end gap-2">
                <div className="relative hidden w-full max-w-[220px] sm:block">
                    <span className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-[#8c998d]">{ICONS.search}</span>
                    <input
                        value={search}
                        onChange={(e) => onSearchChange(e.target.value)}
                        placeholder="Search courses..."
                        aria-label="Search courses"
                        className="w-full rounded-md border border-[#e3e8e2] bg-[#f7faf6] py-1.5 pl-8 pr-3 text-[12.5px] text-[#1f2e22] outline-none placeholder:text-[#8c998d] focus:border-[#244438] focus:bg-white"
                    />
                </div>
                <NotificationBell to="/instructor/notifications" />
                <div className="relative shrink-0">
                    <button
                        onClick={() => setProfileOpen((v) => !v)}
                        className="flex items-center gap-1.5 rounded-md border border-[#e3e8e2] py-1 pl-1 pr-2 text-[12.5px] font-semibold text-[#1f2e22] hover:bg-[#f7faf6]"
                    >
                        <span className="grid h-6 w-6 place-items-center overflow-hidden rounded-full bg-[#eaf2e8] text-[10px] font-bold text-[#355f40]">
                            {user?.avatarUrl ? <img src={user.avatarUrl} alt="" className="h-full w-full object-cover" /> : user?.name?.charAt(0).toUpperCase()}
                        </span>
                        <span className="hidden max-w-28 truncate sm:inline">{user?.name}</span>
                        {ICONS.chevron}
                    </button>
                    {profileOpen && (
                        <>
                            <button aria-label="Close menu" onClick={() => setProfileOpen(false)} className="fixed inset-0 z-40 cursor-default" />
                            <div className="absolute right-0 z-50 mt-1.5 w-44 overflow-hidden rounded-lg border border-[#e3e8e2] bg-white py-1 shadow-xl">
                                <Link to="/instructor/profile" onClick={() => setProfileOpen(false)} className="block px-3 py-2 text-[12.5px] text-[#1f2e22] hover:bg-[#f7faf6]">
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

export default function InstructorLayout() {
    const { logout } = useAuth();
    const [menuOpen, setMenuOpen] = useState(false);
    const [collapsed, setCollapsed] = useState(() => localStorage.getItem(SIDEBAR_COLLAPSED_KEY) === "true");
    const [searchParams, setSearchParams] = useSearchParams();
    const [search, setSearch] = useState(searchParams.get("q") || "");
    const closeMenu = () => setMenuOpen(false);
    const toggleCollapsed = () => {
        setCollapsed((value) => {
            const next = !value;
            localStorage.setItem(SIDEBAR_COLLAPSED_KEY, String(next));
            return next;
        });
    };

    // Writes to the current page's own `?q=` param (debounced) - "My courses"
    // reads it back out via useSearchParams, matching the pre-redesign behavior.
    useEffect(() => {
        const timer = setTimeout(() => {
            const next = new URLSearchParams(searchParams);
            if (search.trim()) next.set("q", search.trim());
            else next.delete("q");
            setSearchParams(next, { replace: true });
            // eslint-disable-next-line react-hooks/exhaustive-deps
        }, 350);
        return () => clearTimeout(timer);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [search]);

    return (
        <InstructorPageHeaderProvider>
            <div className="min-h-screen bg-[#f5f6fa] sm:flex">
                <aside className={`sticky top-0 hidden h-screen w-12 shrink-0 flex-col border-r border-[#e3e8e2] bg-white sm:flex ${collapsed ? "" : "amd:w-[184px]"}`}>
                    <SidebarContent closeMenu={closeMenu} logout={logout} collapsed={collapsed} onToggleCollapsed={toggleCollapsed} />
                </aside>

                {menuOpen && (
                    <div className="fixed inset-0 z-40 sm:hidden">
                        <button onClick={closeMenu} aria-label="Close navigation" className="absolute inset-0 bg-[#1f2e22]/35" />
                        <aside className="relative flex h-full w-[min(15rem,82vw)] flex-col border-r border-[#e3e8e2] bg-white shadow-2xl">
                            <SidebarContent closeMenu={closeMenu} logout={logout} fullLabels />
                        </aside>
                    </div>
                )}

                <div className="min-w-0 flex-1">
                    <InstructorTopbar onOpenMenu={() => setMenuOpen(true)} search={search} onSearchChange={setSearch} />
                    <main className="instructor-page min-h-[calc(100vh-46px)] px-[14px] py-[10px]">
                        <div className="mx-auto w-full max-w-7xl">
                            <Outlet />
                        </div>
                    </main>
                </div>
            </div>
        </InstructorPageHeaderProvider>
    );
}
