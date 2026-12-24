import { Link } from "react-router-dom";
import { courseGradient, topicThumbnail, categoryIcon } from "../utils/courseThumbnail.js";

export default function CourseCard({ course, index = 0 }) {
    const topicSrc = topicThumbnail(course);
    const catIconSrc = categoryIcon(course.category_name);
    return <Link to={`/courses/${course.slug}`} className="group overflow-hidden rounded-[1.35rem] border border-[#e8ece7] bg-white transition duration-300 hover:-translate-y-1 hover:border-[#d1ddd2] hover:shadow-xl hover:shadow-[#263f31]/[.07]">
        <div className="relative aspect-[1.62] overflow-hidden bg-[#e8ede8]">
            {course.thumbnail_url ? (
                <img src={course.thumbnail_url} alt={course.title} loading="lazy" className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.035]" />
            ) : topicSrc ? (
                <img src={topicSrc} alt={course.title} loading="lazy" className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.035]" />
            ) : (
                <div className={`grid h-full w-full place-items-center bg-gradient-to-br text-4xl text-white/90 ${courseGradient(course.id ?? index)}`}>💻</div>
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-black/25 to-transparent opacity-70" />
            {catIconSrc ? (
                <img src={catIconSrc} alt={course.category_name} className="absolute left-3 top-3 h-12 w-12 drop-shadow" />
            ) : (
                <span className="absolute left-3 top-3 rounded-full border border-white/50 bg-white/90 px-3 py-1.5 text-[10px] font-bold uppercase tracking-[.12em] text-[#355440] backdrop-blur">{course.category_name || "Explore"}</span>
            )}
            <span className="absolute bottom-3 right-3 rounded-full bg-white/90 px-3 py-1.5 text-xs font-semibold capitalize text-[#45594c] shadow-sm">{course.level || "All levels"}</span>
        </div>
        <div className="p-4 sm:p-5"><h3 className="line-clamp-2 min-h-[3.3rem] text-[17px] font-semibold leading-snug tracking-[-.02em] text-[#263a30] transition group-hover:text-[#467358]">{course.title}</h3><p className="mt-2 text-sm text-[#849087]">{course.instructor_name ? `With ${course.instructor_name}` : "Learn with Mentors Academia"}</p><div className="mt-4 flex items-center justify-between border-t border-[#f0f2ee] pt-3 text-xs text-[#8c958d]"><span>{course.duration_text || "Learn at your pace"}</span>{Number(course.price) > 0 ? <span className="rounded-full bg-[#fdf1e4] px-2.5 py-1 text-xs font-bold text-[#c06a16]">Rs. {Number(course.price).toLocaleString()}</span> : <span className="font-semibold text-[#467358]">Explore <span className="inline-block transition group-hover:translate-x-1">→</span></span>}</div></div>
    </Link>;
}
