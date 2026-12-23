import { useEffect, useState } from "react";
import { getMyGamificationStats } from "../api/gamification.js";

/**
 * A compact "your streak + badges" strip for the student dashboard. Reads
 * current_streak/longest_streak and the fixed badge catalog (earned/locked)
 * from GET /gamification/me - see backend/modules/gamification.
 */
export default function GamificationWidget() {
    const [stats, setStats] = useState(null);

    useEffect(() => {
        getMyGamificationStats().then(setStats).catch(() => {});
    }, []);

    if (!stats) return null;

    const earnedBadges = stats.badges.filter((b) => b.earned);
    const lockedBadges = stats.badges.filter((b) => !b.earned);
    // Purely decorative "last 7 days" bars - the backend only tracks the
    // rolling streak count, not a day-by-day log, so this stylizes that single
    // number into a little upward trend rather than fabricating real history.
    const bars = Array.from({ length: 7 }, (_, i) => Math.min(100, 30 + ((stats.currentStreak + i * 3) % 8) * 10));

    return (
        <div className="mb-5 grid gap-3 sm:grid-cols-2">
            <div className="rounded-2xl border border-[#e7ece5] bg-white p-5">
                <p className="text-xs font-bold uppercase tracking-wide text-[#8a948b]">Daily Learning Streak</p>
                <div className="mt-2 flex items-center gap-3">
                    <span className={`grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-[#fdf1e4] text-2xl ${stats.currentStreak > 0 ? "flame-pulse" : ""}`}>
                        🔥
                    </span>
                    <div>
                        <p className="text-2xl font-bold tracking-tight text-[#344638]">
                            {stats.currentStreak} <span className="text-sm font-medium text-[#8a948b]">day{stats.currentStreak === 1 ? "" : "s"}</span>
                        </p>
                        <p className="text-xs text-[#8a948b]">
                            {stats.longestStreak > stats.currentStreak ? `Best: ${stats.longestStreak} days - keep it up! 🔥` : "Keep it up! 🔥"}
                        </p>
                    </div>
                </div>
                <div className="mt-4 flex h-10 items-end gap-1.5">
                    {bars.map((h, i) => (
                        <div key={i} className="flex-1 rounded-sm bg-[#cfe3d1]" style={{ height: `${h}%`, backgroundColor: i === bars.length - 1 ? "#52765b" : undefined }} />
                    ))}
                </div>
            </div>

            <div className="rounded-2xl border border-[#e7ece5] bg-white p-5">
                <div className="flex items-center justify-between">
                    <p className="text-xs font-bold uppercase tracking-wide text-[#8a948b]">Your Achievements</p>
                    <span className="text-xs font-semibold text-[#8a948b]">
                        {earnedBadges.length} of {stats.badges.length} earned
                    </span>
                </div>
                <div className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                    {stats.badges.slice(0, 4).map((badge) => (
                        <div key={badge.key} title={badge.description} className="flex flex-col items-center gap-1.5 text-center">
                            <span
                                className={`grid h-12 w-12 place-items-center rounded-2xl text-xl ${
                                    badge.earned ? "badge-pop bg-[#eaf2e8]" : "bg-[#f5f7f3] grayscale"
                                }`}
                            >
                                {badge.earned ? badge.icon : "🔒"}
                            </span>
                            <span className={`truncate text-[11px] font-semibold ${badge.earned ? "text-[#344638]" : "text-[#aab3ab]"}`}>{badge.title}</span>
                        </div>
                    ))}
                </div>
                {lockedBadges.length > 0 && (
                    <div className="mt-4 space-y-2 border-t border-[#f0f1ef] pt-3">
                        {lockedBadges.slice(0, 2).map((badge) => {
                            const pct = badge.goal ? Math.min(100, Math.round(((badge.progress || 0) / badge.goal) * 100)) : null;
                            if (pct === null) return null;
                            return (
                                <div key={badge.key} title={badge.description}>
                                    <div className="flex items-center justify-between text-[11px] font-medium text-[#8a948b]">
                                        <span className="truncate">{badge.title}</span>
                                        <span className="shrink-0">{badge.progress || 0}/{badge.goal}</span>
                                    </div>
                                    <div className="mt-1 h-1 w-full overflow-hidden rounded-full bg-[#e7ece5]">
                                        <div className="h-full rounded-full bg-[#9ab59b] transition-all duration-500" style={{ width: `${pct}%` }} />
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>
        </div>
    );
}
