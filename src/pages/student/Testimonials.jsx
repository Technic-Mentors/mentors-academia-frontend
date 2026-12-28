import { useEffect, useState } from "react";
import * as testimonialsApi from "../../api/testimonials.js";
import { apiErrorMessage } from "../../api/client.js";
import { LoadingSpinner } from "../../components/Feedback.jsx";
import PageHeader from "../../components/PageHeader.jsx";
import Button from "../../components/Button.jsx";
import Pill from "../../components/Pill.jsx";
import Icon from "../../components/Icon.jsx";

const STATUS_TONE = { pending: "warning", approved: "success", rejected: "danger" };
const STATUS_LABEL = { pending: "Pending review", approved: "Published on the home page", rejected: "Not approved" };

export default function StudentTestimonials() {
    const [loading, setLoading] = useState(true);
    const [existing, setExisting] = useState(null);
    const [fields, setFields] = useState({ message: "", rating: "0" });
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
            <div>
                <PageHeader title="Leave Feedback" subtitle="Share your experience and help us improve" />
                <div className="max-w-md rounded-2xl border border-[#e7ece5] bg-white p-5">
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
        <div>
            <PageHeader title="Leave Feedback" subtitle="Share your experience and help us improve" />

            <div className="overflow-hidden rounded-3xl border border-[#e7ece5] bg-white">
                <div className="grid lg:grid-cols-2">
                    <div className="relative flex flex-col items-center justify-center overflow-hidden bg-gradient-to-br from-[#eef6ef] to-[#dff0e1] p-8 text-center">
                        <span className="absolute left-8 top-8 text-lg text-[#9ab59b]" aria-hidden="true">✦</span>
                        <span className="absolute bottom-24 right-10 text-lg text-[#9ab59b]" aria-hidden="true">✦</span>
                        <img src="/assets/illustrations/leave-feedback.png" alt="" className="w-full max-w-[280px]" />
                        <h2 className="mt-5 text-xl font-bold text-[#1f2e22]">
                            Your Feedback <span className="text-[#355f40]">Matters!</span>
                        </h2>
                        <p className="mt-2 max-w-xs text-sm text-[#52664f]">
                            Help us improve Mentors Academia by sharing your thoughts and experience.
                        </p>
                    </div>

                    <div className="border-t border-[#edf0ed] p-6 sm:p-8 lg:border-l lg:border-t-0">
                        <div className="flex items-center gap-3">
                            <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-[#eaf2e8] text-xl text-[#d99a1f]">★</span>
                            <div>
                                <h3 className="font-bold text-[#1f2e22]">Rate Your Experience</h3>
                                <p className="text-xs text-[#6b7a6d]">Select a rating to get started</p>
                            </div>
                        </div>

                        {error && <p className="mt-4 text-sm font-medium text-rose-600">{error}</p>}

                        <form onSubmit={submit} className="mt-5">
                            <div className="flex gap-2">
                                {[1, 2, 3, 4, 5].map((n) => (
                                    <button
                                        key={n}
                                        type="button"
                                        onClick={() => setFields((f) => ({ ...f, rating: String(n) }))}
                                        aria-label={`${n} star${n === 1 ? "" : "s"}`}
                                        className={`grid h-14 w-14 place-items-center rounded-xl border-2 text-2xl transition hover:-translate-y-0.5 ${
                                            n <= rating ? "border-[#f0a525] bg-[#fdf6e9] text-[#f0a525]" : "border-[#e4e9e3] text-[#d8ddd6]"
                                        }`}
                                    >
                                        {n <= rating ? "★" : "☆"}
                                    </button>
                                ))}
                            </div>

                            <div className="mt-6 flex items-center gap-2.5">
                                <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-[#eaf2e8] text-[#355f40]"><Icon name="chatBubble" className="h-4 w-4" /></span>
                                <div>
                                    <h3 className="text-sm font-bold text-[#1f2e22]">Your Feedback</h3>
                                    <p className="text-[11px] text-[#6b7a6d]">Tell us about your experience (at least 10 characters)</p>
                                </div>
                            </div>
                            <textarea
                                required
                                minLength={10}
                                className="mt-3 w-full rounded-xl border border-[#dce5dc] bg-white px-4 py-3 text-sm text-[#344638] outline-none transition placeholder:text-[#a7b3a8] focus:border-[#9ab59b] focus:ring-4 focus:ring-[#eaf2e8]"
                                rows={5}
                                maxLength={1000}
                                placeholder="Share your thoughts..."
                                value={fields.message}
                                onChange={(e) => setFields((f) => ({ ...f, message: e.target.value }))}
                            />

                            <Button tone="student" type="submit" disabled={saving || rating === 0} className="mt-5 flex w-full items-center justify-center gap-2">
                                {saving ? "Submitting..." : "Submit Feedback"} <span aria-hidden="true">→</span>
                            </Button>
                        </form>
                    </div>
                </div>
            </div>
        </div>
    );
}
