// Admin-portal-only status chip, styled to the redesign's exact palette.
// A sibling to Pill.jsx (not a replacement) - Pill still backs the
// student/instructor/public UI untouched; this is the "admin variant".
const TONES = {
    success: "bg-[#e5f5ec] text-[#0b6b43]",
    warning: "bg-[#fdedd6] text-[#8a4b00]",
    neutral: "bg-[#eef0f6] text-[#424b66]",
    // Not in the 3-color spec (green/amber/neutral), but kept visually
    // distinct from "warning" (pending) so "rejected" doesn't read as pending.
    danger: "bg-[#fbe4e4] text-[#9a3030]"
};

export default function AdminChip({ children, tone = "neutral", className = "" }) {
    return (
        <span className={`inline-flex items-center rounded-md px-2 py-0.5 text-[10.5px] font-bold uppercase tracking-wide ${TONES[tone] || TONES.neutral} ${className}`}>
            {children}
        </span>
    );
}
