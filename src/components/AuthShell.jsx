export default function AuthShell({ eyebrow, title, description, children }) {
    return (
        <div className="mx-auto grid max-w-6xl gap-8 px-5 py-8 sm:px-8 md:grid-cols-[.92fr_1.08fr] md:items-center md:gap-14 md:py-12 lg:px-12">
            <section className="relative hidden min-h-[570px] overflow-hidden rounded-[2rem] bg-[#fdf6ec] md:flex md:flex-col md:items-center md:justify-center md:p-12">
                <div className="absolute -right-16 -top-16 h-56 w-56 rounded-full bg-[#F69133]/10" />
                <div className="absolute -bottom-20 -left-10 h-64 w-64 rounded-full bg-[#294F71]/10" />
                <div className="relative flex flex-col items-center text-center">
                    <img src="/mentors-logo.png" alt="Mentors Academia" className="h-20 w-auto object-contain sm:h-24" />
                    <p className="mt-8 max-w-sm font-serif text-2xl italic leading-snug text-[#294F71]">
                        "The beautiful thing about learning is that no one can take it away from you."
                    </p>
                    <p className="mt-4 text-xs font-semibold uppercase tracking-[.2em] text-[#8a94a6]">A place to begin again</p>
                </div>
            </section>
            <section className="mx-auto w-full max-w-md py-4 md:py-0">
                <p className="text-xs font-bold uppercase tracking-[.2em] text-[#71927b]">{eyebrow}</p>
                <h1 className="mt-3 text-3xl font-semibold tracking-[-.045em] text-[#21362b] sm:text-4xl">{title}</h1>
                <p className="mt-3 text-sm leading-6 text-[#78847a]">{description}</p>
                <div className="mt-7 rounded-3xl border border-[#e9ede7] bg-white p-5 shadow-lg shadow-[#263f31]/[.035] sm:p-7">{children}</div>
            </section>
        </div>
    );
}
