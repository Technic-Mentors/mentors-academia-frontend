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

// Same shape as inputClass, but with the admin portal's orange accent instead
// of the student/instructor green - used by admin-only modals (CourseForm's
// admin tone, category/payment/send-back dialogs) via tone-aware components.
export const adminInputClass =
    "w-full rounded-md border border-[#e3e6ee] bg-white px-3 py-2 text-[12.5px] text-[#1f2a47] placeholder:text-[#9aa2b1] transition focus:border-[#2740a8] focus:outline-none focus:ring-2 focus:ring-[#e7ebfb]";

// Same shape as adminInputClass, but in the instructor portal's own green
// accent instead of admin's navy - used by instructor-only modals.
export const instructorInputClass =
    "w-full rounded-md border border-[#e3e8e2] bg-white px-3 py-2 text-[12.5px] text-[#1f2e22] placeholder:text-[#9aa89b] transition focus:border-[#244438] focus:outline-none focus:ring-2 focus:ring-[#eaf2e8]";

// A big dashed "Upload Image" dropzone for admin modals (Add Category, Add
// Course thumbnail) - matches the admin portal's reference design instead of
// a plain <input type="file">. `preview`, when set, replaces the placeholder
// with the chosen image.
export function AdminUploadBox({ preview, onChange, label = "Upload Image", accept = "image/*" }) {
    return (
        <label className="flex h-32 cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-[#dde2ec] bg-[#f8f9fb] text-center transition hover:border-[#F69133] hover:bg-[#fdf6ec]">
            {preview ? (
                <img src={preview} alt="" className="h-full w-full rounded-2xl object-cover" />
            ) : (
                <>
                    <svg viewBox="0 0 24 24" className="h-7 w-7 text-[#9aa2b1]" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M12 16V4" />
                        <path d="m7 9 5-5 5 5" />
                        <path d="M4 15v3a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-3" />
                    </svg>
                    <span className="text-sm font-medium text-[#6b7589]">{label}</span>
                </>
            )}
            <input type="file" accept={accept} onChange={onChange} className="hidden" />
        </label>
    );
}
