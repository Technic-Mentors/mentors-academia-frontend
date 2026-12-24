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

// A handful of real illustrated thumbnails (from the student-portal asset
// pack) for the most common course topics - matched by keyword against the
// course's title/category, since there's one real image per topic rather
// than one per actual course row. Falls back to the gradient treatment
// (courseGradient) for anything that doesn't match a known topic.
const TOPIC_THUMBNAILS = [
    { match: /python/i, src: "/assets/course_thumbnails/python_programming.png" },
    { match: /machine learning|artificial intelligence|\bai\b/i, src: "/assets/course_thumbnails/ai_machine_learning.png" },
    { match: /data science|data analy/i, src: "/assets/course_thumbnails/data_science.png" },
    { match: /web development|javascript|react|html|css/i, src: "/assets/course_thumbnails/web_development.png" }
];

export function topicThumbnail(course) {
    const haystack = `${course?.title || ""} ${course?.category_name || ""}`;
    const found = TOPIC_THUMBNAILS.find((t) => t.match.test(haystack));
    return found?.src || null;
}

// Category icon tiles (public/assets/categories/) matched against this
// platform's real category names - falls back to no icon for anything else
// rather than guessing.
const CATEGORY_ICONS = [
    { match: /web dev|programming/i, src: "/assets/categories/programming.png" },
    { match: /data science/i, src: "/assets/categories/data-science.png" },
    { match: /^design$/i, src: "/assets/categories/design.png" },
    { match: /business/i, src: "/assets/categories/business.png" },
    { match: /marketing/i, src: "/assets/categories/marketing.png" },
    { match: /personal development/i, src: "/assets/categories/personal-dev.png" }
];

export function categoryIcon(categoryName) {
    if (!categoryName) return null;
    return CATEGORY_ICONS.find((c) => c.match.test(categoryName))?.src || null;
}
