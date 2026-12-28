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
    Calendar: <Icon path={<><rect x="3" y="4.5" width="18" height="16" rx="2" /><path d="M3 9.5h18" /><path d="M8 2.5v4" /><path d="M16 2.5v4" /></>} />,
    Assessments: <Icon path={<><path d="M8 3.5h8a1 1 0 0 1 1 1V6H7V4.5a1 1 0 0 1 1-1Z" /><rect x="5.5" y="4.8" width="13" height="16.2" rx="1.6" /><path d="m9 13 2 2 4-4" /></>} />,
    Portfolio: <Icon path={<path d="M3 7.2a2 2 0 0 1 2-2h4l1.8 2H19a2 2 0 0 1 2 2V18a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z" />} />,
    Messages: <Icon path={<><rect x="3" y="5" width="18" height="14" rx="2.2" /><path d="m4 7 8 6 8-6" /></>} />,
    Wishlist: <Icon path={<path d="M12 20.5s-7.5-4.6-9.8-9A5.3 5.3 0 0 1 12 6a5.3 5.3 0 0 1 9.8 5.5c-2.3 4.4-9.8 9-9.8 9Z" />} />,
    "Peer reviews": <Icon path={<><path d="m9 12 2 2 4-4" /><circle cx="12" cy="12" r="9" /></>} />,
    Certificates: <Icon path={<><circle cx="12" cy="8" r="5.2" /><path d="m8.5 12.5-1.4 7 4.9-2.6 4.9 2.6-1.4-7" /></>} />,
    "Learning paths": <Icon path={<><circle cx="5.5" cy="6" r="2.3" /><circle cx="12" cy="18" r="2.3" /><circle cx="18.5" cy="6" r="2.3" /><path d="M7.4 7.4 10 15.5" /><path d="M16.6 7.4 14 15.5" /></>} />,
    "Become an instructor": <Icon path={<><circle cx="9" cy="8" r="3.2" /><path d="M3.5 19.5c0-3.5 2.5-5.8 5.5-5.8s5.5 2.3 5.5 5.8" /><path d="m16.5 9 1.6 1.6L21.5 7" /></>} />,
    "Leave feedback": <Icon path={<path d="m12 3 2.6 5.6 6.1.7-4.5 4.2 1.2 6-5.4-3-5.4 3 1.2-6-4.5-4.2 6.1-.7Z" />} />,
    Profile: <Icon path={<><circle cx="12" cy="8.2" r="3.6" /><path d="M4.2 20c.9-4 3.8-6.3 7.8-6.3S19 16 19.8 20" /></>} />,
    Notifications: <Icon path={<><path d="M6 10a6 6 0 1 1 12 0c0 4 1.5 5.5 1.5 5.5h-15S6 14 6 10Z" /><path d="M10 18.5a2 2 0 0 0 4 0" /></>} />,
    "New course": <Icon path={<><path d="M12 5v14" /><path d="M5 12h14" /></>} />,
    Earnings: <Icon path={<><rect x="2.5" y="6" width="19" height="12" rx="2" /><circle cx="12" cy="12" r="3" /><path d="M6 10v4" /><path d="M18 10v4" /></>} />,
    Tasks: <Icon path={<><path d="M4 6h16" /><path d="M4 12h16" /><path d="M4 18h10" /></>} />,
    Grading: <Icon path={<><path d="m9 12 2 2 4-4" /><circle cx="12" cy="12" r="9" /></>} />,
    logout: <Icon path={<><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" /><path d="m16 17 5-5-5-5" /><path d="M21 12H9" /></>} />,
    store: <Icon path={<><path d="M3 9.5 4.3 4h15.4L21 9.5" /><path d="M4 9.5h16V20H4Z" /><path d="M9 20v-5h6v5" /></>} />,
    chevron: <Icon className="h-3.5 w-3.5" path={<path d="m6 9 6 6 6-6" />} />,
    chevronRight: <Icon className="h-4 w-4" path={<path d="m9 6 6 6-6 6" />} />
};

export default function DashboardLayout({ title, links }) {
    const { user, logout } = useAuth();
    const [menuOpen, setMenuOpen] = useState(false);
    const [profileOpen, setProfileOpen] = useState(false);
    const [searchParams, setSearchParams] = useSearchParams();
    const [search, setSearch] = useState(searchParams.get("q") || "");
    const flatLinks = links.flatMap((entry) => entry.items || [entry]);
    const portalBase = `/${flatLinks[0]?.to.split("/")[1]}`;
    const closeMenu = () => setMenuOpen(false);

    // `links` is an array of either a plain {to,label} item (rendered
    // ungrouped) or a {label?, items: [...]} group (rendered with a small
    // uppercase section heading, matching the admin portal's nav groups).
    // Notifications is always appended as its own trailing, unlabeled group -
    // the same spot it always rendered in before groups existed - deduped
    // globally in case a portal ever lists it explicitly too.
    const seenTo = new Set();
    const dedupe = (items) =>
        items.filter((item) => {
            if (!item.to || seenTo.has(item.to)) return false;
            seenTo.add(item.to);
            return true;
        });
    // Consecutive plain (ungrouped) entries collapse into one bucket, so
    // e.g. "My courses"/"Calendar" sit together instead of each getting its
    // own group-sized gap.
    const rawGroups = [];
    for (const entry of links) {
        if (entry.items) {
            rawGroups.push(entry);
            continue;
        }
        const last = rawGroups[rawGroups.length - 1];
        if (last?.ungrouped) {
            last.items.push(entry);
        } else {
            rawGroups.push({ items: [entry], ungrouped: true });
        }
    }
    const groups = [...rawGroups, { items: [{ to: `${portalBase}/notifications`, label: "Notifications" }] }]
        .map((group) => ({ ...group, items: dedupe(group.items) }))
        .filter((group) => group.items.length > 0);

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
        <nav className="flex-1 space-y-4 overflow-y-auto px-3 py-4">
            {groups.map((group, index) => (
                <div key={group.label || `group-${index}`}>
                    {group.label && (
                        <p className="mb-1.5 px-3 text-[10px] font-bold uppercase tracking-[.16em] text-[#8c998d]">{group.label}</p>
                    )}
                    <div className="space-y-1">
                        {group.items.map((link) => (
                            <NavLink
                                key={link.to}
                                to={link.to}
                                end={link.end}
                                onClick={closeMenu}
                                className={({ isActive }) =>
                                    `group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition ${
                                        isActive ? "bg-[#2541a8] font-bold text-white" : "font-bold text-[#69776c] hover:bg-[#f5f8f3] hover:text-[#365a3e]"
                                    }`
                                }
                            >
                                {({ isActive }) => (
                                    <>
                                        <span className="shrink-0">{ICONS[link.label] || <Icon path={<circle cx="12" cy="12" r="2" />} />}</span>
                                        <span className="truncate">{link.label}</span>
                                        {isActive && <span className="ml-auto shrink-0">{ICONS.chevronRight}</span>}
                                    </>
                                )}
                            </NavLink>
                        ))}
                    </div>
                </div>
            ))}
        </nav>
    );

    const sidebar = (
        <>
            <div className="flex h-[4.5rem] items-center justify-between border-b border-[#e9eee7] px-5">
                <Link to="/" onClick={closeMenu} className="inline-flex">
                    <img src="/mentors-logo.png" alt="Mentors Academia" className="h-12 w-auto object-contain" />
                </Link>
                <button onClick={closeMenu} aria-label="Close menu" className="grid h-9 w-9 place-items-center rounded-lg text-xl text-[#758277] lg:hidden">
                    ×
                </button>
            </div>
            {navigation}
            <div className="border-t border-[#e9eee7] p-3">
                <Link
                    to="/"
                    className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-[#69776c] transition hover:bg-[#f5f8f3] hover:text-[#365a3e]"
                >
                    <span className="shrink-0">{ICONS.store}</span>
                    Visit public website
                </Link>
                <button
                    onClick={logout}
                    className="mt-1 flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-[#69776c] transition hover:bg-[#f5f8f3] hover:text-[#365a3e]"
                >
                    <span className="shrink-0">{ICONS.logout}</span>
                    Log out
                </button>
                <div className="relative mt-2 overflow-hidden rounded-2xl bg-[#eaf2e8] px-3 pb-2 pt-4 text-center">
                    <img src="/assets/illustrations/books-cap.png" alt="" className="relative mx-auto h-16 w-auto object-contain" />
                </div>
                <DeveloperCredit className="mt-3 justify-center text-[10px] text-[#8a968b]" />
            </div>
        </>
    );

    return (
        <div className="min-h-screen bg-[#f6f7fa] lg:flex">
            <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col border-r border-[#e6ebe4] bg-[#f9fbf8] lg:flex">{sidebar}</aside>
            {menuOpen && (
                <div className="fixed inset-0 z-40 lg:hidden">
                    <button onClick={closeMenu} aria-label="Close navigation" className="absolute inset-0 bg-[#193126]/35 backdrop-blur-[2px]" />
                    <aside className="relative flex h-full w-[min(19rem,85vw)] flex-col border-r border-[#e6ebe4] bg-[#f9fbf8] shadow-2xl">{sidebar}</aside>
                </div>
            )}
            <div className="min-w-0 flex-1 lg:ml-64">
                <header className="sticky top-0 z-20 flex h-[4.5rem] items-center justify-between border-b border-[#e7eaf0] bg-white px-4 sm:px-6 lg:px-9">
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
                            <Icon
                                path={<><circle cx="11" cy="11" r="7" /><path d="m21 21-4.3-4.3" /></>}
                                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9aa89c]"
                            />
                            <input
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                placeholder="Search courses..."
                                aria-label="Search courses"
                                className="w-full rounded-full border border-[#e4eae2] bg-[#f8faf7] py-2 pl-9 pr-3 text-sm text-[#344638] outline-none placeholder:text-[#9aa89c] focus:border-[#9ab59b] focus:bg-white"
                            />
                        </div>
                        <NotificationBell to={`${portalBase}/notifications`} />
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
                                        <Link to={`${portalBase}/profile`} onClick={() => setProfileOpen(false)} className="block px-4 py-2.5 text-sm text-[#2c3752] hover:bg-[#f7f8fa]">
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
                <main className="dashboard-page min-h-[calc(100vh-4.5rem)] px-4 py-5 sm:px-6 sm:py-7 lg:px-9 lg:py-9">
                    <div className="mx-auto w-full max-w-7xl">
                        <Outlet />
                    </div>
                </main>
            </div>
        </div>
    );
}
