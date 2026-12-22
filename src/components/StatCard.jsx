import { Link } from "react-router-dom";

const COLORS = {
    blue: "bg-[#e7edfc] text-[#3b5bdb]",
    teal: "bg-[#e3f6f1] text-[#0f9b8e]",
    purple: "bg-[#efe9fb] text-[#7c4dd6]",
    orange: "bg-[#fdf0e3] text-[#e08a2c]",
    green: "bg-[#e6f6ea] text-[#3aa65a]"
};

export default function StatCard({ label, value, subtext, icon, color = "blue", to }) {
    const content = (
        <div className="flex items-center gap-3.5">
            {icon && <span className={`grid h-11 w-11 shrink-0 place-items-center rounded-full text-lg ${COLORS[color]}`}>{icon}</span>}
            <div className="min-w-0">
                <p className="truncate text-sm text-[#6b7589]">{label}</p>
                <p className="mt-0.5 text-2xl font-bold tracking-tight text-[#1f2b47]">{value ?? "..."}</p>
                {subtext && <p className="mt-0.5 truncate text-xs text-[#8a94a6]">{subtext}</p>}
            </div>
        </div>
    );

    const className = "block rounded-2xl border border-[#e9ebf1] bg-white p-5 transition hover:-translate-y-0.5 hover:shadow-md hover:shadow-[#1f2b47]/5";

    return to ? (
        <Link to={to} className={className}>
            {content}
        </Link>
    ) : (
        <div className={className}>{content}</div>
    );
}
