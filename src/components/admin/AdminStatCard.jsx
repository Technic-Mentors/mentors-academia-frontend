import { Link } from "react-router-dom";

const COLORS = {
    blue: "bg-[#e7ebfb] text-[#2740a8]",
    teal: "bg-[#e3f6f1] text-[#0b6b43]",
    purple: "bg-[#efe9fb] text-[#5b3fa8]",
    orange: "bg-[#fdedd6] text-[#8a4b00]",
    green: "bg-[#e5f5ec] text-[#0b6b43]"
};

// 42px-tall stat card, number and label side by side (not stacked) - the
// admin redesign's compact variant of StatCard.jsx, which stays as-is for
// the student/instructor portals that also use it.
export default function AdminStatCard({ label, value, icon, color = "blue", to, onClick }) {
    const content = (
        <div className="flex h-[42px] items-center gap-2 rounded-lg border border-[#e3e6ee] bg-white px-2.5">
            {icon && <span className={`grid h-6 w-6 shrink-0 place-items-center rounded-md text-xs ${COLORS[color] || COLORS.blue}`}>{icon}</span>}
            <div className="flex min-w-0 items-baseline gap-1.5">
                <span className="text-[15px] font-bold leading-none text-[#1f2a47]">{value ?? "…"}</span>
                <span className="truncate text-[11px] leading-none text-[#5b6478]">{label}</span>
            </div>
        </div>
    );

    if (to) return <Link to={to} className="block transition hover:border-[#2740a8]">{content}</Link>;
    if (onClick) return <button type="button" onClick={onClick} className="block w-full text-left">{content}</button>;
    return content;
}
