import { Link } from "react-router-dom";

const COLORS = {
    blue: "bg-[#e7ebfb] text-[#2740a8]",
    teal: "bg-[#e3f6f1] text-[#0b6b43]",
    purple: "bg-[#efe9fb] text-[#5b3fa8]",
    orange: "bg-[#fdedd6] text-[#8a4b00]",
    green: "bg-[#e5f5ec] text-[#0b6b43]"
};

// Instructor portal's compact 42px stat card - same shape/behavior as
// AdminStatCard.jsx (number and label side by side, click/link support,
// active-state highlight) but with the instructor's own green accent border.
export default function InstructorStatCard({ label, value, icon, color = "blue", subtext, active = false, to, onClick }) {
    const content = (
        <div
            className={`flex h-[42px] items-center gap-2 rounded-lg border bg-white px-2.5 transition ${
                active ? "border-[#244438]" : "border-[#e3e8e2]"
            }`}
        >
            {icon && <span className={`grid h-6 w-6 shrink-0 place-items-center rounded-md text-xs ${COLORS[color] || COLORS.blue}`}>{icon}</span>}
            <div className="flex min-w-0 flex-col justify-center leading-none">
                <div className="flex items-baseline gap-1.5">
                    <span className="text-[15px] font-bold leading-none text-[#1f2e22]">{value ?? "…"}</span>
                    <span className="truncate text-[11px] leading-none text-[#657368]">{label}</span>
                </div>
                {subtext && <span className="mt-0.5 truncate text-[10px] leading-none text-[#8c998d]">{subtext}</span>}
            </div>
        </div>
    );

    if (to) return <Link to={to} className="block hover:border-[#244438]">{content}</Link>;
    if (onClick) return <button type="button" onClick={onClick} className="block w-full text-left">{content}</button>;
    return content;
}
