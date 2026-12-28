import { useState } from "react";

const WEEKDAY_LABELS = ["M", "T", "W", "T", "F", "S", "S"];

/**
 * A compact month-view calendar - today highlighted, prev/next navigation.
 * Optionally event-aware: `markedDates` (a Set of "YYYY-MM-DD" strings) draws
 * a small dot under any day that has something due, and `onSelectDate` makes
 * days clickable - both optional and unused by the admin Overview page's
 * plain decorative usage, so that call site is unaffected.
 */
export default function MiniCalendar({ markedDates, onSelectDate, selectedDate }) {
    const today = new Date();
    const [viewDate, setViewDate] = useState(new Date(today.getFullYear(), today.getMonth(), 1));

    const year = viewDate.getFullYear();
    const month = viewDate.getMonth();
    const monthLabel = viewDate.toLocaleDateString(undefined, { month: "long", year: "numeric" });

    const firstDay = new Date(year, month, 1);
    // Convert JS's Sunday=0 week start to a Monday=0 start, matching the M T W T F S S header.
    const leadingBlanks = (firstDay.getDay() + 6) % 7;
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    const cells = [...Array(leadingBlanks).fill(null), ...Array.from({ length: daysInMonth }, (_, i) => i + 1)];
    const isToday = (day) => day === today.getDate() && month === today.getMonth() && year === today.getFullYear();
    const dayKey = (day) => `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
    const isSelected = (day) => selectedDate === dayKey(day);
    const isMarked = (day) => markedDates?.has(dayKey(day));

    const changeMonth = (delta) => setViewDate(new Date(year, month + delta, 1));

    return (
        <div className="rounded-xl border border-[#e9ebf1] bg-white p-3.5">
            <div className="mb-2 flex items-center justify-between">
                <h3 className="text-xs font-bold uppercase tracking-wide text-[#8a94a6]">{monthLabel}</h3>
                <div className="flex items-center gap-1">
                    <button onClick={() => changeMonth(-1)} aria-label="Previous month" className="grid h-6 w-6 place-items-center rounded-md text-[#8a94a6] hover:bg-[#f5f6f8]">
                        ‹
                    </button>
                    <button onClick={() => changeMonth(1)} aria-label="Next month" className="grid h-6 w-6 place-items-center rounded-md text-[#8a94a6] hover:bg-[#f5f6f8]">
                        ›
                    </button>
                </div>
            </div>
            <div className="grid grid-cols-7 gap-y-1 text-center text-[11px]">
                {WEEKDAY_LABELS.map((label, i) => (
                    <span key={i} className="font-semibold text-[#b7bec9]">
                        {label}
                    </span>
                ))}
                {cells.map((day, i) =>
                    day === null ? (
                        <span key={i} />
                    ) : (
                        <button
                            key={i}
                            type="button"
                            onClick={() => onSelectDate?.(dayKey(day))}
                            className={`relative mx-auto grid h-6 w-6 place-items-center rounded-full ${
                                isSelected(day)
                                    ? "bg-[#2541a8] font-semibold text-white"
                                    : isToday(day)
                                    ? "bg-[#1f2b47] font-semibold text-white"
                                    : "text-[#44546b] hover:bg-[#f5f6f8]"
                            } ${onSelectDate ? "cursor-pointer" : "cursor-default"}`}
                        >
                            {day}
                            {isMarked(day) && <span className="absolute bottom-0.5 h-1 w-1 rounded-full bg-[#F69133]" />}
                        </button>
                    )
                )}
            </div>
        </div>
    );
}
