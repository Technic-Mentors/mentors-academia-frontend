import usePaginatedList from "../../hooks/usePaginatedList.js";
import { listNotifications, markNotificationRead } from "../../api/notifications.js";
import Pagination from "../../components/Pagination.jsx";
import { LoadingSpinner, ErrorState, EmptyState } from "../../components/Feedback.jsx";
import Icon from "../../components/Icon.jsx";

function timeAgo(dateString) {
    if (!dateString) return "";
    const minutes = Math.floor((Date.now() - new Date(dateString).getTime()) / 60000);
    if (minutes < 1) return "just now";
    if (minutes < 60) return `${minutes}m ago`;
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours}h ago`;
    return `${Math.floor(hours / 24)}d ago`;
}

export default function Notifications() {
    const { data, pagination, isLoading, error, setPage, setLimit, setFilter, params, refetch } = usePaginatedList(listNotifications, { limit: 10 });

    const markRead = async (id) => {
        await markNotificationRead(id);
        refetch();
    };

    const markAllRead = async () => {
        await Promise.all(data.filter((item) => !item.is_read).map((item) => markNotificationRead(item.id)));
        refetch();
    };

    const unreadCount = data.filter((item) => !item.is_read).length;

    return (
        <div className="mx-auto max-w-5xl">
            <div className="fade-up relative mb-6 grid items-center gap-6 overflow-hidden rounded-3xl border border-[#d8e4d8] bg-gradient-to-br from-[#eef6ef] to-[#dff0e1] p-6 sm:p-8 md:grid-cols-[auto_1fr_auto]">
                <span className="absolute right-10 top-6 text-lg text-[#9ab59b]" aria-hidden="true">✦</span>
                <span className="absolute bottom-8 left-16 hidden text-sm text-[#9ab59b] sm:block" aria-hidden="true">✦</span>
                <img src="/assets/illustrations/notifications.png" alt="" className="mx-auto h-28 w-28 shrink-0 object-contain sm:h-32 sm:w-32" />
                <div className="min-w-0 text-center md:text-left">
                    <p className="text-xs font-bold uppercase tracking-[.18em] text-[#71927b]">Stay in the loop</p>
                    <h2 className="mt-1 text-xl font-bold text-[#1f2e22] sm:text-2xl">Notifications</h2>
                    <p className="mt-2 max-w-md text-sm text-[#52664f] sm:text-base">Updates about your courses and account.</p>
                </div>
                <div className="mx-auto shrink-0 rounded-2xl bg-white/90 px-6 py-4 text-center shadow-sm md:mx-0">
                    <span className="mx-auto grid h-10 w-10 place-items-center rounded-full bg-[#eaf2e8] text-[#355f40]"><Icon name="bell" className="h-5 w-5" /></span>
                    <p className="mt-2 text-2xl font-bold text-[#1f2e22]">{unreadCount}</p>
                    <p className="text-xs font-medium text-[#6b7a6d]">Unread</p>
                </div>
            </div>
            <div className="mb-6 flex flex-wrap items-end justify-end gap-3">
                <div className="flex items-center gap-2">
                    {unreadCount > 0 && (
                        <button onClick={markAllRead} className="text-xs font-semibold text-[#477453] hover:underline">
                            Mark all as read
                        </button>
                    )}
                    <button
                        onClick={() => setFilter("unread", params.unread === "true" ? undefined : "true")}
                        className={`rounded-full border px-4 py-2 text-xs font-semibold transition ${
                            params.unread === "true" ? "border-[#a9c5aa] bg-[#eaf2e8] text-[#477453]" : "border-[#e0e7df] bg-white text-[#6b7a6d] hover:border-[#b8cdb9]"
                        }`}
                    >
                        {params.unread === "true" ? "Showing unread" : "Show unread only"}
                    </button>
                </div>
            </div>

            {isLoading && (
                <div className="rounded-3xl border border-[#e8ede7] bg-white py-10">
                    <LoadingSpinner />
                </div>
            )}
            {error && <ErrorState message={error} onRetry={refetch} />}
            {!isLoading && !error && data.length === 0 && (
                <div className="rounded-3xl border border-dashed border-[#d8e2d8] bg-white">
                    <EmptyState
                        illustration="/assets/empty-states/no-messages.png"
                        title={params.unread === "true" ? "You’re all caught up" : "No notifications yet"}
                        subtitle="When there’s an update, you’ll find it here."
                    />
                </div>
            )}
            {!isLoading && !error && data.length > 0 && (
                <>
                <div className="mb-4 flex items-center gap-2.5">
                    <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-[#eaf2e8] text-[#355f40]"><Icon name="bell" className="h-4 w-4" /></span>
                    <h3 className="text-sm font-bold text-[#1f2e22]">Recent Updates</h3>
                </div>
                <div className="overflow-hidden rounded-3xl border border-[#e7ece5] bg-white">
                    {data.map((item) => (
                        <article key={item.id} className={`flex items-start gap-3 border-b border-[#eff2ed] p-4 last:border-0 sm:p-5 ${item.is_read ? "" : "bg-[#f7faf5]"}`}>
                            <span className={`mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full ${item.is_read ? "bg-[#d4ddd5]" : "bg-[#5b8261]"}`} />
                            <div className="min-w-0 flex-1">
                                <div className="flex flex-wrap items-center justify-between gap-2">
                                    <h3 className="text-sm font-semibold text-[#3c4f3f]">{item.title}</h3>
                                    <time className="shrink-0 text-[11px] text-[#929b93]">{timeAgo(item.created_at)}</time>
                                </div>
                                <p className="mt-1 text-sm leading-6 text-[#758177]">{item.message}</p>
                                {!item.is_read && (
                                    <button onClick={() => markRead(item.id)} className="mt-2 text-xs font-semibold text-[#54805c] hover:underline">
                                        Mark as read
                                    </button>
                                )}
                            </div>
                        </article>
                    ))}
                </div>
                </>
            )}
            <Pagination pagination={pagination} onPageChange={setPage} onLimitChange={setLimit} />
        </div>
    );
}
