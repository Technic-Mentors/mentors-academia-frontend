import { Link } from "react-router-dom";

const TONES = {
    default: "border-[#e9ebf1] bg-white",
    highlight: "border-[#f8d9ae] bg-[#fef3e7]"
};

const ICON_TONES = {
    default: "bg-[#eef1f7] text-[#44546b]",
    highlight: "bg-[#fde3bf] text-[#c96a10]"
};

export default function StatCard({ label, value, subtext, icon, tone = "default", to }) {
    const content = (
        <>
            <div className="flex items-start justify-between gap-3">
                <p className="text-sm font-medium text-[#6b7589]">{label}</p>
                {icon && <span className={`grid h-9 w-9 shrink-0 place-items-center rounded-full text-base ${ICON_TONES[tone]}`}>{icon}</span>}
            </div>
            <p className="mt-3 text-3xl font-semibold tracking-tight text-[#1f2b47]">{value ?? "..."}</p>
            {subtext && <p className="mt-1 text-xs text-[#8a94a6]">{subtext}</p>}
        </>
    );

    const className = `block rounded-2xl border p-5 transition ${TONES[tone]} ${to ? "hover:-translate-y-0.5 hover:shadow-md hover:shadow-[#1f2b47]/5" : ""}`;

    return to ? (
        <Link to={to} className={className}>
            {content}
        </Link>
    ) : (
        <div className={className}>{content}</div>
    );
}
