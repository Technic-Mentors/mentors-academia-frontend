import { Link } from "react-router-dom";

const fallbackImages = ["photo-1516321318423-f06f85e504b3", "photo-1519389950473-47ba0277781c", "photo-1558655146-9f40138edfeb"];

export default function CourseCard({ course, index = 0 }) {
    const image = course.thumbnail_url || `https://images.unsplash.com/${fallbackImages[index % fallbackImages.length]}?auto=format&fit=crop&w=800&q=80`;
    return <Link to={`/courses/${course.slug}`} className="group overflow-hidden rounded-[1.35rem] border border-[#e8ece7] bg-white transition duration-300 hover:-translate-y-1 hover:border-[#d1ddd2] hover:shadow-xl hover:shadow-[#263f31]/[.07]">
        <div className="relative aspect-[1.62] overflow-hidden bg-[#e8ede8]"><img src={image} alt={course.title} loading="lazy" className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.035]" /><div className="absolute inset-0 bg-gradient-to-t from-black/25 to-transparent opacity-70" /><span className="absolute left-3 top-3 rounded-full border border-white/50 bg-white/90 px-3 py-1.5 text-[10px] font-bold uppercase tracking-[.12em] text-[#355440] backdrop-blur">{course.category_name || "Explore"}</span><span className="absolute bottom-3 right-3 rounded-full bg-white/90 px-3 py-1.5 text-xs font-semibold capitalize text-[#45594c] shadow-sm">{course.level || "All levels"}</span></div>
        <div className="p-4 sm:p-5"><h3 className="line-clamp-2 min-h-[3.3rem] text-[17px] font-semibold leading-snug tracking-[-.02em] text-[#263a30] transition group-hover:text-[#467358]">{course.title}</h3><p className="mt-2 text-sm text-[#849087]">{course.instructor_name ? `With ${course.instructor_name}` : "Learn with Mentors Academia"}</p><div className="mt-4 flex items-center justify-between border-t border-[#f0f2ee] pt-3 text-xs text-[#8c958d]"><span>{course.duration_text || "Learn at your pace"}</span><span className="font-semibold text-[#467358]">Explore <span className="inline-block transition group-hover:translate-x-1">→</span></span></div></div>
    </Link>;
}
