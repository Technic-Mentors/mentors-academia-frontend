const TONES = {
    neutral: "bg-[#eef1f7] text-[#44546b]",
    success: "bg-emerald-50 text-emerald-700",
    warning: "bg-[#fde3bf] text-[#c96a10]",
    danger: "bg-rose-50 text-rose-700"
};

export default function Pill({ children, tone = "neutral", className = "" }) {
    return (
        <span className={`inline-flex items-center rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide ${TONES[tone]} ${className}`}>
            {children}
        </span>
    );
}
