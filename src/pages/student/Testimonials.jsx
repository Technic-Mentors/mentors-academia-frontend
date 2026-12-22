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

    return (
        <div className="max-w-md">
            <h2 className="text-lg font-semibold mb-1 text-[#26392e]">Share your experience</h2>
            <p className="mb-4 text-sm text-[#7b877d]">Tell other learners what studying here has been like. Approved testimonials are featured on our home page.</p>
            {error && <p className="text-red-600 text-sm mb-3">{error}</p>}
            <form onSubmit={submit}>
                <FormField label="Your rating">
                    <select className={inputClass} value={fields.rating} onChange={(e) => setFields((f) => ({ ...f, rating: e.target.value }))}>
                        {[5, 4, 3, 2, 1].map((n) => (
                            <option key={n} value={n}>
                                {"★".repeat(n)}
                                {"☆".repeat(5 - n)}
                            </option>
                        ))}
                    </select>
                </FormField>
                <FormField label="Your testimonial">
                    <textarea
                        className={inputClass}
                        rows={5}
                        maxLength={1000}
                        placeholder="What did you enjoy most about learning here?"
                        value={fields.message}
                        onChange={(e) => setFields((f) => ({ ...f, message: e.target.value }))}
                        required
                    />
                </FormField>
                <Button type="submit" disabled={saving}>
                    {saving ? "Submitting..." : "Submit testimonial"}
                </Button>
            </form>
        </div>
    );
}
