// Shared page header for student-portal pages: a bold title, a short
// subtitle, and a small accent underline - kept deliberately simple so each
// page's own illustration/content provides its visual identity instead of
// repeating the same banner artwork on every route.
export default function PageHeader({ title, subtitle, className = "" }) {
    return (
        <div className={`mb-5 ${className}`}>
            <h1 className="text-2xl font-bold tracking-tight text-[#1f2e22] sm:text-3xl">{title}</h1>
            {subtitle && <p className="mt-1 text-sm text-[#6b7589] sm:text-base">{subtitle}</p>}
            <span className="mt-2.5 block h-1 w-10 rounded-full bg-[#355f40]" />
        </div>
    );
}
