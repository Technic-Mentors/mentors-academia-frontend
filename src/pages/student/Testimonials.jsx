import { useEffect, useState } from "react";
import * as testimonialsApi from "../../api/testimonials.js";
import { apiErrorMessage } from "../../api/client.js";
import { LoadingSpinner } from "../../components/Feedback.jsx";
import FormField, { inputClass } from "../../components/FormField.jsx";
import Button from "../../components/Button.jsx";
import Pill from "../../components/Pill.jsx";

const STATUS_TONE = { pending: "warning", approved: "success", rejected: "danger" };
const STATUS_LABEL = { pending: "Pending review", approved: "Published on the home page", rejected: "Not approved" };

export default function StudentTestimonials() {
    const [loading, setLoading] = useState(true);
    const [existing, setExisting] = useState(null);
    const [fields, setFields] = useState({ message: "", rating: "5" });
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");

    useEffect(() => {
        testimonialsApi
            .getMyTestimonial()
            .then(setExisting)
            .catch((err) => setError(apiErrorMessage(err)))
            .finally(() => setLoading(false));
    }, []);

    const submit = async (e) => {
        e.preventDefault();
        setSaving(true);
        setError("");
        try {
            const testimonial = await testimonialsApi.submitTestimonial({
                message: fields.message,
                rating: Number(fields.rating)
            });
            setExisting(testimonial);
        } catch (err) {
            setError(apiErrorMessage(err));
        } finally {
            setSaving(false);
        }
    };

    if (loading) return <LoadingSpinner />;

    if (existing) {
        return (
            <div className="max-w-md">
                <h2 className="text-lg font-semibold text-[#26392e]">Your testimonial</h2>
                <div className="mt-4 rounded-2xl border border-[#e7ece5] bg-white p-5">
                    <div className="flex items-center justify-between gap-3">
                        <span className="text-sm font-semibold text-[#344638]">{"★".repeat(existing.rating || 0)}{"☆".repeat(5 - (existing.rating || 0))}</span>
                        <Pill tone={STATUS_TONE[existing.status]}>{STATUS_LABEL[existing.status] || existing.status}</Pill>
                    </div>
                    <p className="mt-3 text-sm leading-6 text-[#4a564c]">{existing.message}</p>
                    {existing.status === "rejected" && existing.rejection_reason && (
                        <p className="mt-3 text-xs text-rose-600">Admin feedback: {existing.rejection_reason}</p>
                    )}
                </div>
            </div>
        );
    }

    const rating = Number(fields.rating);

    return (
        <div className="mx-auto max-w-md rounded-2xl border border-[#e7ece5] bg-white p-6 text-center sm:p-8">
            <span className="text-3xl" aria-hidden="true">
                ✨
            </span>
            <h2 className="mt-2 text-lg font-bold text-[#26392e]">How was your learning experience?</h2>
            <p className="mt-1 text-xs text-[#7b877d]">Approved testimonials are featured on our home page.</p>

            {error && <p className="mt-3 text-sm font-medium text-rose-600">{error}</p>}

            <form onSubmit={submit} className="mt-5 text-left">
                <div className="mb-5 flex justify-center gap-1.5">
                    {[1, 2, 3, 4, 5].map((n) => (
                        <button
                            key={n}
                            type="button"
                            onClick={() => setFields((f) => ({ ...f, rating: String(n) }))}
                            aria-label={`${n} star${n === 1 ? "" : "s"}`}
                            className={`text-3xl leading-none transition hover:scale-110 ${n <= rating ? "text-[#f0a525]" : "text-[#d8ddd6]"}`}
                        >
                            {n <= rating ? "★" : "☆"}
                        </button>
                    ))}
                </div>
                <FormField label="Your testimonial">
                    <textarea
                        className={inputClass}
                        rows={5}
                        maxLength={1000}
                        placeholder="Share your thoughts..."
                        value={fields.message}
                        onChange={(e) => setFields((f) => ({ ...f, message: e.target.value }))}
                        required
                    />
                </FormField>
                <Button type="submit" disabled={saving} className="w-full">
                    {saving ? "Submitting..." : "Submit Feedback"}
                </Button>
            </form>
        </div>
    );
}
