import { Link } from "react-router-dom";

const COLORS = {
    blue: "bg-[#e7edfc] text-[#2541a8]",
    teal: "bg-[#e3f6f1] text-[#0f9b8e]",
    purple: "bg-[#efe9fb] text-[#7c4dd6]",
    orange: "bg-[#fdf0e3] text-[#e08a2c]",
    green: "bg-[#e6f6ea] text-[#3aa65a]"
};

// Compact "label + icon on top, big number below" layout - denser than a
// stacked icon-left card, so more of these fit above the fold at once.
export default function StatCard({ label, value, subtext, icon, color = "blue", to, onClick, active = false }) {
    const content = (
        <>
            <div className="flex items-center justify-between gap-2">
                <p className="truncate text-[11px] font-semibold uppercase tracking-wide text-[#8a94a6]">{label}</p>
                {icon && <span className={`grid h-7 w-7 shrink-0 place-items-center rounded-lg text-sm ${COLORS[color]}`}>{icon}</span>}
            </div>
            <p className="mt-2 text-[1.6rem] font-bold leading-none tracking-tight text-[#1f2b47]">{value ?? "..."}</p>
            {subtext && <p className="mt-1.5 truncate text-xs text-[#8a94a6]">{subtext}</p>}
        </>
    );

    const className = `block w-full rounded-xl border p-3.5 text-left transition hover:-translate-y-0.5 hover:shadow-md hover:shadow-[#1f2b47]/5 ${
        active ? "border-[#1f2b47] bg-[#f6f7fa]" : "border-[#e9ebf1] bg-white"
    }`;

    if (to) {
        return (
            <Link to={to} className={className}>
                {content}
            </Link>
        );
    }
    if (onClick) {
        return (
            <button type="button" onClick={onClick} className={className}>
                {content}
            </button>
        );
    }
    return <div className={className}>{content}</div>;
}
