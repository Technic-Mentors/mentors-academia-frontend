const VARIANTS = {
    primary: "bg-[#244438] text-white hover:bg-[#315b47] disabled:opacity-50",
    secondary: "border border-[#dce5dc] bg-white text-[#526b58] hover:bg-[#f4f8f2] disabled:opacity-50",
    danger: "bg-rose-700 text-white hover:bg-rose-800 disabled:opacity-50"
};

// Admin portal redesign's exact palette - opt-in via `tone="admin"` so every
// other existing call site (default/student tones) is unaffected.
const ADMIN_VARIANTS = {
    primary: "bg-[#f59032] text-[#1f2a47] hover:brightness-95 disabled:opacity-50",
    secondary: "border border-[#e3e6ee] bg-white text-[#1f2a47] hover:bg-[#f5f6fa] disabled:opacity-50",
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
    // Admin/instructor redesigns both want a compact, 6px-radius control
    // instead of the pill shape the rest of the app uses - instructor reuses
    // the same green palette as the default tone, just the compact shape.
    const shape = tone === "admin" || tone === "instructor" ? "rounded-md px-3.5 py-2 text-[12.5px] font-bold" : "rounded-full px-5 py-2.5 text-sm font-semibold";
    return (
        <button className={`${shape} transition-colors ${palette[variant]} ${className}`} {...props}>
            {children}
        </button>
    );
}
