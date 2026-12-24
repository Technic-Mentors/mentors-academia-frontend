const VARIANTS = {
    primary: "bg-[#244438] text-white hover:bg-[#315b47] disabled:opacity-50",
    secondary: "border border-[#dce5dc] bg-white text-[#526b58] hover:bg-[#f4f8f2] disabled:opacity-50",
    danger: "bg-rose-700 text-white hover:bg-rose-800 disabled:opacity-50"
};

// Admin dashboard uses the real Mentors Academia brand (navy/orange, extracted
// from the logo) instead of the green used by the rest of the app - opt-in via
// `tone="admin"` so every other existing call site is unaffected.
const ADMIN_VARIANTS = {
    primary: "bg-[#F69133] text-white hover:bg-[#e07f22] disabled:opacity-50",
    secondary: "border border-[#e4e7ec] bg-white text-[#44546b] hover:bg-[#f7f8fa] disabled:opacity-50",
    danger: "bg-rose-700 text-white hover:bg-rose-800 disabled:opacity-50"
};

// The student-portal theme's exact "primary buttons" color (#355f40) - opt-in
// via `tone="student"` so the public/marketing site's existing green is unaffected.
const STUDENT_VARIANTS = {
    primary: "bg-[#355f40] text-white hover:bg-[#2a4d33] disabled:opacity-50",
    secondary: "border border-[#dce5dc] bg-white text-[#526b58] hover:bg-[#f4f8f2] disabled:opacity-50",
    danger: "bg-rose-700 text-white hover:bg-rose-800 disabled:opacity-50"
};

export default function Button({ variant = "primary", tone = "default", className = "", children, ...props }) {
    const palette = tone === "admin" ? ADMIN_VARIANTS : tone === "student" ? STUDENT_VARIANTS : VARIANTS;
    return (
        <button
            className={`rounded-full px-5 py-2.5 text-sm font-semibold transition-colors ${palette[variant]} ${className}`}
            {...props}
        >
            {children}
        </button>
    );
}
