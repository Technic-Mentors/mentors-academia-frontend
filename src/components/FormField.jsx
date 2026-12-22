export default function FormField({ label, error, children }) {
    return (
        <label className="block mb-4">
            <span className="mb-2 block text-sm font-semibold text-[#46564a]">{label}</span>
            {children}
            {error && <span className="mt-1.5 block text-xs font-medium text-rose-600">{error}</span>}
        </label>
    );
}

export const inputClass =
    "w-full rounded-xl border border-[#e4e9e3] bg-white px-4 py-3 text-sm text-[#33463a] placeholder:text-[#a0aaa0] transition focus:border-[#84a88a] focus:outline-none focus:ring-4 focus:ring-[#dfece0]/60";
