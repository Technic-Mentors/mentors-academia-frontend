import { useEffect, useState } from "react";
import { getMyGamificationStats } from "../api/gamification.js";

// Maps each fixed badge key (backend/modules/gamification/badges.js) to one
// of the cropped badge-icon assets (public/assets/badges/, sourced from the
// student-portal asset pack) instead of an emoji.
const BADGE_ICONS = {
    "first-course-completed": "/assets/badges/target.png",
    "five-courses-completed": "/assets/badges/rocket.png",
    "quiz-master": "/assets/badges/star.png",
    "perfect-score": "/assets/badges/crown.png",
    "seven-day-streak": "/assets/badges/chart.png",
    "thirty-day-streak": "/assets/badges/trophy.png",
    "first-certificate": "/assets/badges/book.png",
    specialist: "/assets/badges/diamond.png"
};

const DAY_LABELS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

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

    // Purely decorative "last 7 days" bars - the backend only tracks the
    // rolling streak count, not a day-by-day log, so this stylizes that single
    // number into a little upward trend rather than fabricating real history.
    const bars = Array.from({ length: 7 }, (_, i) => Math.min(100, 30 + ((stats.currentStreak + i * 3) % 8) * 10));
    const todayIndex = (new Date().getDay() + 6) % 7; // getDay(): 0=Sun..6=Sat -> 0=Mon..6=Sun

    const badgeRow = stats.badges.slice(0, 4);
    const progressList = stats.badges.filter((b) => b.goal).slice(0, 2);

    return (
        <div className="mb-5 grid gap-3 sm:grid-cols-2">
            <div className="rounded-2xl bg-[#1f3b2b] p-5 text-white">
                <div className="flex items-center justify-between">
                    <p className="flex items-center gap-1.5 text-sm font-bold">🔥 Daily Learning Streak</p>
                    <span className="flex items-center gap-1.5 rounded-full bg-white/10 px-2.5 py-1 text-xs font-semibold">
                        📅 {stats.currentStreak} day{stats.currentStreak === 1 ? "" : "s"}
                    </span>
                </div>
                <div className="mt-3 flex items-center gap-3">
                    <img
                        src="/assets/progress/flame.png"
                        alt=""
                        className={`h-14 w-14 shrink-0 ${stats.currentStreak > 0 ? "flame-pulse" : ""}`}
                    />
                    <p className="text-sm font-semibold text-[#cfe3d1]">Keep it up! 🔥</p>
                </div>
                <div className="mt-5 flex h-10 items-end gap-1.5">
                    {bars.map((h, i) => (
                        <div
                            key={i}
                            className="flex-1 rounded-sm bg-white/15"
                            style={{ height: `${h}%`, backgroundColor: i === todayIndex ? "#ffffff" : undefined }}
                        />
                    ))}
                </div>
                <div className="mt-1.5 flex gap-1.5 text-[10px] font-medium text-[#9db8a4]">
                    {DAY_LABELS.map((d, i) => (
                        <span key={d} className={`flex-1 text-center ${i === todayIndex ? "font-bold text-white" : ""}`}>
                            {d}
                        </span>
                    ))}
                </div>
            </div>

            <div className="rounded-2xl bg-[#1f3b2b] p-5 text-white">
                <div className="flex items-center justify-between">
                    <p className="flex items-center gap-1.5 text-sm font-bold">🏆 Your Achievements</p>
                    <span className="text-xs font-semibold text-[#9db8a4]">
                        {stats.badges.filter((b) => b.earned).length} of {stats.badges.length} earned
                    </span>
                </div>
                <div className="mt-4 grid grid-cols-4 gap-2">
                    {badgeRow.map((badge) => (
                        <div key={badge.key} title={badge.description} className="flex flex-col items-center gap-1.5 text-center">
                            <span className="badge-pop grid h-11 w-11 place-items-center rounded-full bg-white/10 p-2">
                                <img src={BADGE_ICONS[badge.key]} alt="" className="h-full w-full object-contain" />
                            </span>
                            <span className="truncate text-[10px] font-semibold text-[#cfe3d1]">{badge.title}</span>
                        </div>
                    ))}
                </div>
                {progressList.length > 0 && (
                    <div className="mt-4 space-y-2.5 border-t border-white/10 pt-3">
                        {progressList.map((badge) => {
                            // Earned badges don't carry a live `progress` value from the API
                            // (it's only computed for ones still in progress) - treat earned as complete.
                            const current = badge.earned ? badge.goal : badge.progress || 0;
                            const pct = Math.min(100, Math.round((current / badge.goal) * 100));
                            return (
                                <div key={badge.key} title={badge.description}>
                                    <div className="flex items-center justify-between text-[11px] font-medium text-[#cfe3d1]">
                                        <span className="truncate">{badge.title}</span>
                                        <span className="shrink-0">{current}/{badge.goal}</span>
                                    </div>
                                    <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                                        <div className="h-full rounded-full bg-[#9ab59b] transition-all duration-500" style={{ width: `${pct}%` }} />
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>

            {stats.missions?.length > 0 && (
                <div className="rounded-2xl bg-[#1f3b2b] p-5 text-white sm:col-span-2">
                    <div className="flex items-center justify-between">
                        <p className="flex items-center gap-1.5 text-sm font-bold">🎯 Missions & Challenges</p>
                        <span className="text-xs font-semibold text-[#9db8a4]">{stats.points} points earned</span>
                    </div>
                    <div className="mt-4 grid gap-3 sm:grid-cols-3">
                        {stats.missions.map((mission) => {
                            const pct = Math.min(100, Math.round((mission.progress / mission.goal) * 100));
                            return (
                                <div key={mission.key} className={`rounded-xl p-3 ${mission.completed ? "bg-white/15" : "bg-white/5"}`}>
                                    <div className="flex items-center justify-between gap-2">
                                        <span className="text-lg">{mission.icon}</span>
                                        <span className="rounded-full bg-white/10 px-2 py-0.5 text-[9px] font-bold uppercase tracking-wide text-[#9db8a4]">
                                            {mission.period}
                                        </span>
                                    </div>
                                    <p className="mt-1.5 text-xs font-semibold text-white">{mission.title}</p>
                                    <p className="mt-0.5 truncate text-[10px] text-[#cfe3d1]">{mission.description}</p>
                                    <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                                        <div className="h-full rounded-full bg-[#9ab59b] transition-all duration-500" style={{ width: `${pct}%` }} />
                                    </div>
                                    <p className="mt-1 text-[10px] font-medium text-[#9db8a4]">
                                        {mission.completed ? `✓ Done · +${mission.points} pts` : `${mission.progress}/${mission.goal} · +${mission.points} pts`}
                                    </p>
                                </div>
                            );
                        })}
                    </div>
                </div>
            )}
        </div>
    );
}
