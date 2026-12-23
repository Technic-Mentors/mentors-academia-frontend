// A small fixed set of vivid gradients used as a course-card thumbnail
// fallback when a course has no uploaded thumbnail_url, so the dashboard
// still looks colorful/eye-catching instead of a flat gray placeholder.
// Picked deterministically from the course/enrollment id so the same course
// always gets the same look.
const GRADIENTS = [
    "from-[#0ea5e9] to-[#1e3a8a]",
    "from-[#f59e0b] to-[#1e293b]",
    "from-[#14b8a6] to-[#0f172a]",
    "from-[#6366f1] to-[#1e1b4b]",
    "from-[#ec4899] to-[#4c1d95]",
    "from-[#22c55e] to-[#064e3b]"
];

export function courseGradient(seed) {
    const n = Number(seed) || 0;
    return GRADIENTS[Math.abs(n) % GRADIENTS.length];
}
