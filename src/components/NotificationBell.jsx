import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { listNotifications, markNotificationRead } from "../api/notifications.js";
import { apiErrorMessage } from "../api/client.js";

function relativeTime(value) {
    if (!value) return "Recently";
    const elapsed = Math.max(0, Date.now() - new Date(value).getTime());
    const minutes = Math.floor(elapsed / 60000);
    if (minutes < 1) return "Just now";
    if (minutes < 60) return `${minutes}m ago`;
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours}h ago`;
    return `${Math.floor(hours / 24)}d ago`;
}

export default function NotificationBell({ to = "/notifications" }) {
    const [open, setOpen] = useState(false); const [items, setItems] = useState([]); const [unread, setUnread] = useState(0); const [error, setError] = useState(""); const [busyId, setBusyId] = useState(null);
    const load = async () => { try { const result = await listNotifications({ page: 1, limit: 5, unread: true }); setItems(result.data || []); setUnread(result.pagination?.totalRecords || 0); setError(""); } catch (err) { setError(apiErrorMessage(err)); } };
    useEffect(() => { load(); const timer = setInterval(load, 60000); return () => clearInterval(timer); }, []);
    const markRead = async (id) => { setBusyId(id); try { await markNotificationRead(id); setItems((current) => current.filter((item) => item.id !== id)); setUnread((count) => Math.max(0, count - 1)); } catch (err) { setError(apiErrorMessage(err)); } finally { setBusyId(null); } };
    return <div className="relative"><button type="button" aria-label={`Notifications${unread ? `, ${unread} unread` : ""}`} aria-expanded={open} onClick={() => setOpen((value) => !value)} className="relative grid h-10 w-10 place-items-center rounded-xl border border-[#e5ebe4] bg-white text-[#55725c] transition hover:border-[#c9dac9] hover:bg-[#f7faf6]"><svg aria-hidden="true" viewBox="0 0 24 24" className="h-[18px] w-[18px]" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d="M18 9a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9" /><path d="M10 21h4" /></svg>{unread > 0 && <span className="absolute -right-1 -top-1 min-w-[1.15rem] rounded-full border-2 border-white bg-[#568062] px-1 text-center text-[9px] font-bold leading-[1.1rem] text-white">{unread > 99 ? "99+" : unread}</span>}</button>{open && <><button type="button" aria-label="Close notifications" onClick={() => setOpen(false)} className="fixed inset-0 z-40 cursor-default" /><div className="absolute right-0 z-50 mt-3 w-[min(23rem,calc(100vw-2rem))] overflow-hidden rounded-2xl border border-[#e7ece5] bg-white shadow-2xl shadow-[#253b2c]/15"><div className="flex items-center justify-between border-b border-[#edf0eb] px-4 py-3"><div><h2 className="text-sm font-semibold text-[#304335]">Notifications</h2><p className="mt-0.5 text-[11px] text-[#869187]">{unread ? `${unread} unread` : "You’re all caught up"}</p></div><button onClick={() => setOpen(false)} className="grid h-8 w-8 place-items-center rounded-lg text-lg text-[#829087] hover:bg-[#f5f7f3]" aria-label="Close">×</button></div>{error ? <p className="px-4 py-5 text-xs leading-5 text-rose-600">{error}</p> : items.length ? <div className="max-h-80 overflow-y-auto">{items.map((item) => <article key={item.id} className="border-b border-[#f0f2ef] px-4 py-3 last:border-0"><div className="flex gap-3"><span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-[#65916d]" /><div className="min-w-0 flex-1"><div className="flex items-start justify-between gap-2"><h3 className="text-xs font-semibold text-[#3d5140]">{item.title}</h3><span className="shrink-0 text-[10px] text-[#9aa39a]">{relativeTime(item.created_at)}</span></div><p className="mt-1 text-xs leading-5 text-[#778379]">{item.message}</p><button disabled={busyId === item.id} onClick={() => markRead(item.id)} className="mt-2 text-[11px] font-semibold text-[#598062] hover:underline disabled:opacity-50">{busyId === item.id ? "Saving…" : "Mark as read"}</button></div></div></article>)}</div> : <div className="px-4 py-8 text-center"><span className="text-2xl text-[#8ba98d]">✳</span><p className="mt-2 text-xs text-[#7f8b80]">No unread notifications yet.</p></div>}<Link to={to} onClick={() => setOpen(false)} className="block border-t border-[#edf0eb] bg-[#fafbf8] px-4 py-3 text-center text-xs font-semibold text-[#52765b] transition hover:bg-[#f1f5ef]">View all notifications ↗</Link></div></>}</div>;
}
