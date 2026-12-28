import { topicThumbnail, courseGradient } from "../utils/courseThumbnail.js";
import Icon from "./Icon.jsx";

/**
 * A flat, logo-style thumbnail tile for a course (solid brand color + a
 * simple mark), matching the student dashboard's enrolled-course cards -
 * distinct from the photographic illustrations used elsewhere (catalogue,
 * wishlist). Falls back to the existing topic illustration, then to the
 * colorful gradient, for any course that isn't JS/Python/React.
 */
export default function CourseTopicTile({ course, className = "" }) {
    const haystack = `${course?.title || ""} ${course?.category_name || ""}`;

    if (/javascript|\bjs\b/i.test(haystack)) {
        return (
            <div className={`grid place-items-center bg-[#f0db4f] ${className}`}>
                <span className="text-3xl font-extrabold text-[#1a1a1a]">JS</span>
            </div>
        );
    }

    if (/\breact\b/i.test(haystack)) {
        return (
            <div className={`grid place-items-center bg-[#0b1220] ${className}`}>
                <svg viewBox="0 0 40 40" className="h-10 w-10" fill="none">
                    <circle cx="20" cy="20" r="3.2" fill="#61dafb" />
                    <g stroke="#61dafb" strokeWidth="1.6">
                        <ellipse cx="20" cy="20" rx="16" ry="6.2" />
                        <ellipse cx="20" cy="20" rx="16" ry="6.2" transform="rotate(60 20 20)" />
                        <ellipse cx="20" cy="20" rx="16" ry="6.2" transform="rotate(120 20 20)" />
                    </g>
                </svg>
            </div>
        );
    }

    const topicSrc = topicThumbnail(course);
    if (topicSrc) {
        return (
            <div className={className}>
                <img src={topicSrc} alt="" className="h-full w-full object-cover" />
            </div>
        );
    }

    return (
        <div className={`grid place-items-center bg-gradient-to-br ${courseGradient(course?.id)} ${className}`}>
            <Icon name="book" className="h-8 w-8 opacity-90" />
        </div>
    );
}
