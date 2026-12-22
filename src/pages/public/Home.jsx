import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { listCourses } from "../../api/courses.js";
import { listCategories } from "../../api/categories.js";
import CourseCard from "../../components/CourseCard.jsx";

const Arrow = () => <span aria-hidden="true">↗</span>;
const categories = [
    { name: "Technology", icon: "⌘", tone: "bg-sky-50 text-sky-700" },
    { name: "Business", icon: "↗", tone: "bg-amber-50 text-amber-700" },
    { name: "Design", icon: "✳", tone: "bg-rose-50 text-rose-700" },
    { name: "Personal Growth", icon: "✦", tone: "bg-violet-50 text-violet-700" }
];

export default function Home() {
    const [courses, setCourses] = useState([]);
    const [topics, setTopics] = useState([]);
    useEffect(() => {
        listCourses({ page: 1, limit: 3 }).then((r) => setCourses(r.data || [])).catch(() => {});
        listCategories().then(setTopics).catch(() => {});
    }, []);
    const topicNames = topics.length ? topics.slice(0, 4).map((t, i) => ({ ...categories[i % categories.length], name: t.name, id: t.id })) : categories;

    return (
        <div className="overflow-hidden">
            <section className="relative bg-[#f7f6f1]">
                <div className="absolute -right-24 -top-40 h-[34rem] w-[34rem] rounded-full bg-[#dceee7] blur-[2px]" />
                <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-5 py-16 sm:px-8 md:grid-cols-[1.06fr_.94fr] md:py-24 lg:px-12 lg:py-28">
                    <div className="max-w-2xl">
                        <span className="inline-flex items-center gap-2 rounded-full border border-[#d8dfd9] bg-white/75 px-3.5 py-2 text-xs font-semibold tracking-wide text-[#395d50]"><span className="h-2 w-2 rounded-full bg-[#4c8b70]" /> A little learning goes a long way</span>
                        <h1 className="mt-7 text-5xl font-semibold leading-[1.07] tracking-[-.055em] text-[#172b27] sm:text-6xl lg:text-[4.6rem]">Good things happen when you <span className="font-serif font-normal italic text-[#48836e]">keep learning.</span></h1>
                        <p className="mt-6 max-w-lg text-base leading-7 text-[#62706b] sm:text-lg">Find your next skill, learn from people who know their craft, and make progress that feels like your own.</p>
                        <div className="mt-9 flex flex-col gap-3 sm:flex-row">
                            <Link to="/courses" className="inline-flex items-center justify-center gap-3 rounded-full bg-[#1e3932] px-6 py-3.5 text-sm font-semibold text-white shadow-lg shadow-[#1e3932]/10 transition hover:-translate-y-0.5 hover:bg-[#294b41]">Explore courses <Arrow /></Link>
                            <Link to="/signup" className="inline-flex items-center justify-center rounded-full border border-[#d2d9d4] bg-white/70 px-6 py-3.5 text-sm font-semibold text-[#26453b] transition hover:border-[#6e9b86]">Start learning for free</Link>
                        </div>
                        <div className="mt-10 flex items-center gap-3 text-sm text-[#64716b]"><div className="flex -space-x-2"><span className="grid h-9 w-9 place-items-center rounded-full border-2 border-[#f7f6f1] bg-[#ead8c5] text-xs">A</span><span className="grid h-9 w-9 place-items-center rounded-full border-2 border-[#f7f6f1] bg-[#d2e2d5] text-xs">M</span><span className="grid h-9 w-9 place-items-center rounded-full border-2 border-[#f7f6f1] bg-[#e7d4d8] text-xs">S</span></div><span><strong className="text-[#263d35]">Learn at your pace.</strong> Grow in your own way.</span></div>
                    </div>
                    <div className="relative mx-auto w-full max-w-[34rem] md:ml-auto">
                        <div className="relative aspect-[.91] overflow-hidden rounded-[2rem] bg-[#d8e3d9] shadow-2xl shadow-[#334d42]/10 sm:aspect-[1.02]">
                            <img className="h-full w-full object-cover" src="https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=1100&q=85" alt="Learners sharing ideas around a table" />
                            <div className="absolute inset-0 bg-gradient-to-t from-[#152b25]/55 via-transparent to-transparent" />
                            <div className="absolute bottom-5 left-5 right-5 rounded-2xl border border-white/50 bg-white/90 p-4 shadow-xl backdrop-blur sm:bottom-7 sm:left-7 sm:right-7 sm:p-5"><div className="flex items-center justify-between gap-3"><div><p className="text-xs font-medium uppercase tracking-[.16em] text-[#758078]">Make room to grow</p><p className="mt-1 text-base font-semibold tracking-tight text-[#24372f] sm:text-lg">One thoughtful lesson at a time.</p></div><span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-[#e6efe8] text-xl text-[#477761]">✦</span></div></div>
                        </div>
                        <div className="absolute -left-5 top-9 rounded-2xl border border-white/70 bg-white px-4 py-3 shadow-lg sm:-left-9"><p className="text-xs text-[#76817b]">A place to begin</p><p className="mt-1 text-sm font-semibold text-[#29483c]">Curiosity looks good on you ✨</p></div>
                    </div>
                </div>
            </section>

            <section id="categories" className="mx-auto max-w-7xl px-5 py-16 sm:px-8 md:py-20 lg:px-12">
                <div className="flex flex-wrap items-end justify-between gap-4"><div><p className="text-xs font-bold uppercase tracking-[.2em] text-[#70947e]">A good place to start</p><h2 className="mt-3 text-3xl font-semibold tracking-[-.04em] text-[#1d302a] sm:text-4xl">Explore what interests you</h2></div><Link to="/courses" className="text-sm font-semibold text-[#42725c] hover:text-[#1e3932]">See all courses <Arrow /></Link></div>
                <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">{topicNames.map((item, i) => <Link key={item.id || item.name} to={`/courses?category=${encodeURIComponent(item.id || item.name)}`} className="group rounded-2xl border border-[#e9ece7] bg-white p-4 transition hover:-translate-y-1 hover:border-[#ceddd1] hover:shadow-lg hover:shadow-[#263f31]/5 sm:p-5"><span className={`grid h-11 w-11 place-items-center rounded-xl text-xl ${item.tone}`}>{item.icon}</span><span className="mt-4 block font-semibold text-[#293b33]">{item.name}</span><span className="mt-1 block text-xs text-[#929b94]">Find your next idea <span className="float-right transition group-hover:translate-x-1">→</span></span></Link>)}</div>
            </section>

            <section className="bg-[#f7f6f1] py-16 md:py-20"><div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-12"><div className="flex flex-wrap items-end justify-between gap-4"><div><p className="text-xs font-bold uppercase tracking-[.2em] text-[#70947e]">Picked for your next chapter</p><h2 className="mt-3 text-3xl font-semibold tracking-[-.04em] text-[#1d302a] sm:text-4xl">A few good courses</h2><p className="mt-2 text-sm text-[#758078]">Practical ideas, shared by people who care about their craft.</p></div><Link to="/courses" className="hidden rounded-full border border-[#d7ded7] bg-white px-5 py-3 text-sm font-semibold text-[#315642] transition hover:border-[#9eb7a5] sm:inline-flex">Browse the collection <span className="ml-2">↗</span></Link></div>
                    {courses.length ? <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{courses.map((course, index) => <CourseCard key={course.id} course={course} index={index} />)}</div> : <div className="mt-8 rounded-3xl border border-dashed border-[#d5dfd7] bg-white/60 px-6 py-12 text-center"><span className="text-3xl">✳</span><h3 className="mt-3 font-semibold text-[#293b33]">Your next favourite course is on its way</h3><p className="mt-1 text-sm text-[#79847d]">Take a look at the course collection to see what’s available.</p><Link to="/courses" className="mt-5 inline-flex rounded-full bg-[#1e3932] px-5 py-2.5 text-sm font-semibold text-white">Browse courses</Link></div>}</div></section>

            <section className="mx-auto max-w-7xl px-5 py-16 sm:px-8 md:py-20 lg:px-12"><div className="overflow-hidden rounded-[2rem] bg-[#203c34] px-6 py-10 text-white sm:px-10 md:flex md:items-center md:justify-between md:gap-8 md:px-14 md:py-12"><div><p className="text-xs font-semibold uppercase tracking-[.2em] text-[#a9c9b5]">Your experience matters here</p><h2 className="mt-3 max-w-xl text-3xl font-semibold tracking-[-.04em] sm:text-4xl">Have something worth teaching?</h2><p className="mt-3 max-w-lg text-sm leading-6 text-[#cedbd3]">Bring your knowledge to a community of curious learners. Share what you know and help someone take the next step.</p></div><Link to="/signup" className="mt-7 inline-flex shrink-0 items-center gap-3 rounded-full bg-[#f1ede2] px-6 py-3.5 text-sm font-semibold text-[#243e33] transition hover:bg-white md:mt-0">Teach with us <Arrow /></Link></div></section>
        </div>
    );
}
