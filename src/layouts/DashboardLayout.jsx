import { useEffect, useState } from "react";
import { Link, NavLink, Outlet, useSearchParams } from "react-router-dom";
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
    "My courses": <Icon path={<><rect x="3" y="4" width="18" height="16" rx="2.2" /><path d="M3 9h18" /><path d="M8 4v16" /></>} />,
    Wishlist: <Icon path={<path d="M12 20.5s-7.5-4.6-9.8-9A5.3 5.3 0 0 1 12 6a5.3 5.3 0 0 1 9.8 5.5c-2.3 4.4-9.8 9-9.8 9Z" />} />,
    "Peer reviews": <Icon path={<><path d="m9 12 2 2 4-4" /><circle cx="12" cy="12" r="9" /></>} />,
    Certificates: <Icon path={<><circle cx="12" cy="8" r="5.2" /><path d="m8.5 12.5-1.4 7 4.9-2.6 4.9 2.6-1.4-7" /></>} />,
    "Learning paths": <Icon path={<><circle cx="5.5" cy="6" r="2.3" /><circle cx="12" cy="18" r="2.3" /><circle cx="18.5" cy="6" r="2.3" /><path d="M7.4 7.4 10 15.5" /><path d="M16.6 7.4 14 15.5" /></>} />,
    "Become an instructor": <Icon path={<><circle cx="9" cy="8" r="3.2" /><path d="M3.5 19.5c0-3.5 2.5-5.8 5.5-5.8s5.5 2.3 5.5 5.8" /><path d="m16.5 9 1.6 1.6L21.5 7" /></>} />,
    "Leave feedback": <Icon path={<path d="m12 3 2.6 5.6 6.1.7-4.5 4.2 1.2 6-5.4-3-5.4 3 1.2-6-4.5-4.2 6.1-.7Z" />} />,
    Profile: <Icon path={<><circle cx="12" cy="8.2" r="3.6" /><path d="M4.2 20c.9-4 3.8-6.3 7.8-6.3S19 16 19.8 20" /></>} />,
    Notifications: <Icon path={<><path d="M6 10a6 6 0 1 1 12 0c0 4 1.5 5.5 1.5 5.5h-15S6 14 6 10Z" /><path d="M10 18.5a2 2 0 0 0 4 0" /></>} />,
    "New course": <Icon path={<><path d="M12 5v14" /><path d="M5 12h14" /></>} />,
    Tasks: <Icon path={<><path d="M4 6h16" /><path d="M4 12h16" /><path d="M4 18h10" /></>} />,
    Grading: <Icon path={<><path d="m9 12 2 2 4-4" /><circle cx="12" cy="12" r="9" /></>} />,
    logout: <Icon path={<><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" /><path d="m16 17 5-5-5-5" /><path d="M21 12H9" /></>} />,
    store: <Icon path={<><path d="M3 9.5 4.3 4h15.4L21 9.5" /><path d="M4 9.5h16V20H4Z" /><path d="M9 20v-5h6v5" /></>} />
};

export default function DashboardLayout({ title, links }) {
    const { user, logout } = useAuth();
    const [menuOpen, setMenuOpen] = useState(false);
    const [searchParams, setSearchParams] = useSearchParams();
    const [search, setSearch] = useState(searchParams.get("q") || "");
    const portalBase = `/${links[0]?.to.split("/")[1]}`;
    const navItems = [...links, { to: `${portalBase}/notifications`, label: "Notifications" }].filter(
        (item, index, all) => item.to && all.findIndex((entry) => entry.to === item.to) === index
    );
    const closeMenu = () => setMenuOpen(false);

    // Writes to the current page's own `?q=` param (debounced) rather than
    // navigating anywhere - pages that care (e.g. "My courses") read it back
    // out via useSearchParams; pages that don't just ignore it.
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

    const navigation = (
        <nav className="flex-1 space-y-1 px-3 py-4">
            {navItems.map((link) => (
                <NavLink
                    key={link.to}
                    to={link.to}
                    end={link.end}
                    onClick={closeMenu}
                    className={({ isActive }) =>
                        `group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition ${
                            isActive ? "bg-[#2541a8] font-bold text-white" : "font-semibold text-[#aebfaf] hover:bg-white/10 hover:text-white"
                        }`
                    }
                >
                    <span className="shrink-0">{ICONS[link.label] || <Icon path={<circle cx="12" cy="12" r="2" />} />}</span>
                    <span className="truncate">{link.label}</span>
                </NavLink>
            ))}
        </nav>
    );

    const sidebar = (
        <>
            <div className="flex h-[4.5rem] items-center justify-between border-b border-white/10 px-5">
                <Link to="/" onClick={closeMenu} className="inline-flex">
                    <img src="/mentors-logo.png" alt="Mentors Academia" className="h-10 w-auto object-contain brightness-0 invert" />
                </Link>
                <button onClick={closeMenu} aria-label="Close menu" className="grid h-9 w-9 place-items-center rounded-lg text-xl text-white/70 lg:hidden">
                    ×
                </button>
            </div>
            {navigation}
            <div className="border-t border-white/10 p-3">
                <Link to="/" className="flex items-center gap-3 rounded-xl px-3 py-2 text-xs font-semibold text-[#aebfaf] transition hover:bg-white/10 hover:text-white">
                    <span className="shrink-0">{ICONS.store}</span>
                    Visit public website
                </Link>
                <div className="mt-2 flex items-center gap-3 rounded-2xl bg-white/10 p-3">
                    <div className="grid h-10 w-10 shrink-0 place-items-center overflow-hidden rounded-xl bg-white/15 text-sm font-semibold text-white">
                        {user?.avatarUrl ? <img src={user.avatarUrl} alt="" className="h-full w-full object-cover" /> : user?.name?.charAt(0).toUpperCase()}
                    </div>
                    <div className="min-w-0 flex-1">
                        <p className="truncate text-xs font-semibold text-white">{user?.name}</p>
                        <p className="truncate text-[10px] capitalize text-[#aebfaf]">{user?.role?.replace("_", " ")}</p>
                    </div>
                    <button onClick={logout} title="Sign out" className="grid h-8 w-8 shrink-0 place-items-center rounded-lg text-[#aebfaf] hover:bg-white/10 hover:text-white">
                        {ICONS.logout}
                    </button>
                </div>
                <DeveloperCredit className="mt-3 justify-center text-[10px] text-[#7f9382]" />
            </div>
        </>
    );

    return (
        <div className="min-h-screen bg-[#f3f6f2] lg:flex">
            <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col bg-[#13271c] lg:flex">{sidebar}</aside>
            {menuOpen && (
                <div className="fixed inset-0 z-40 lg:hidden">
                    <button onClick={closeMenu} aria-label="Close navigation" className="absolute inset-0 bg-[#0b1813]/50 backdrop-blur-[2px]" />
                    <aside className="relative flex h-full w-[min(19rem,85vw)] flex-col bg-[#13271c] shadow-2xl">{sidebar}</aside>
                </div>
            )}
            <div className="min-w-0 flex-1 lg:ml-64">
                <header className="sticky top-0 z-20 flex h-[4.5rem] items-center justify-between border-b border-[#e7ece5] bg-white/95 px-4 backdrop-blur-xl sm:px-6 lg:px-9">
                    <div className="flex min-w-0 items-center gap-3">
                        <button
                            onClick={() => setMenuOpen(true)}
                            aria-label="Open navigation"
                            className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-[#e4eae2] text-lg text-[#55725c] lg:hidden"
                        >
                            ☰
                        </button>
                        <div className="min-w-0">
                            <p className="hidden text-[10px] font-semibold uppercase tracking-[.16em] text-[#8c998d] sm:block">Mentors Academia</p>
                            <h1 className="truncate text-sm font-semibold text-[#304335] sm:mt-0.5 sm:text-base">{title}</h1>
                        </div>
                    </div>
                    <div className="flex min-w-0 flex-1 items-center justify-end gap-2 sm:gap-3">
                        <div className="relative hidden w-full max-w-xs sm:block">
                            <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-sm text-[#9aa89c]">🔍</span>
                            <input
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                placeholder="Search courses..."
                                aria-label="Search courses"
                                className="w-full rounded-full border border-[#e4eae2] bg-[#f8faf7] py-2 pl-9 pr-3 text-sm text-[#344638] outline-none placeholder:text-[#9aa89c] focus:border-[#9ab59b] focus:bg-white"
                            />
                        </div>
                        <Link to={`${portalBase}/profile`} className="hidden max-w-40 shrink-0 truncate text-right text-xs font-semibold text-[#68776b] hover:text-[#315d49] sm:block">
                            {user?.name}
                        </Link>
                        <NotificationBell to={`${portalBase}/notifications`} />
                    </div>
                </header>
                <main className="dashboard-page min-h-[calc(100vh-4.5rem)] px-4 py-5 sm:px-6 sm:py-7 lg:px-9 lg:py-9">
                    <div className="mx-auto w-full max-w-7xl">
                        <Outlet />
                    </div>
                </main>
            </div>
        </div>
    );
}
