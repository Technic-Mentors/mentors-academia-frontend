// Instructor-portal-only status chip - same compact shape as AdminChip.jsx
// but in the instructor portal's own green identity instead of admin's
// navy/orange. Pill.jsx itself stays untouched for student/public use.
const TONES = {
    success: "bg-[#e5f5ec] text-[#0b6b43]",
    warning: "bg-[#fdedd6] text-[#8a4b00]",
    neutral: "bg-[#eaf2e8] text-[#52684f]",
    danger: "bg-[#fbe4e4] text-[#9a3030]"
};

export default function InstructorChip({ children, tone = "neutral", className = "" }) {
    return (
        <span className={`inline-flex items-center rounded-md px-2 py-0.5 text-[10.5px] font-bold uppercase tracking-wide ${TONES[tone] || TONES.neutral} ${className}`}>
            {children}
        </span>
    );
}
