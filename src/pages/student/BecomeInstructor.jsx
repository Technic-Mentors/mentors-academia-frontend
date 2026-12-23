import { useState } from "react";
import * as instructorsApi from "../../api/instructors.js";
import { apiErrorMessage } from "../../api/client.js";
import FormField, { inputClass } from "../../components/FormField.jsx";
import Button from "../../components/Button.jsx";

export default function BecomeInstructor() {
    const [fields, setFields] = useState({ qualification: "", experience: "", expertise: "", bio: "" });
    const [resume, setResume] = useState(null);
    const [submitted, setSubmitted] = useState(false);
    const [error, setError] = useState("");
    const [saving, setSaving] = useState(false);

    const update = (key) => (e) => setFields((f) => ({ ...f, [key]: e.target.value }));

    const onSubmit = async (e) => {
        e.preventDefault();
        setSaving(true);
        setError("");
        try {
            await instructorsApi.applyAsInstructor({ ...fields, resume });
            setSubmitted(true);
        } catch (err) {
            setError(apiErrorMessage(err));
        } finally {
            setSaving(false);
        }
    };

    return (
        <div className="mx-auto max-w-4xl overflow-hidden rounded-2xl border border-[#e7ece5] bg-white">
            <div className="grid sm:grid-cols-[minmax(0,220px)_1fr]">
                <div className="relative flex items-center justify-center bg-[#eaf2e8] p-8">
                    {submitted && (
                        <span className="absolute right-3 top-3 rounded-full bg-[#fdf1e4] px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-[#c06a16]">
                            Pending
                        </span>
                    )}
                    <span className="text-7xl" aria-hidden="true">
                        🧑‍💻
                    </span>
                </div>

                <div className="p-6 sm:p-8">
                    <h2 className="text-xl font-bold text-[#2d3b2f]">Join Our Instructor Team</h2>
                    <p className="mt-1 text-sm text-[#6b7a6d]">Share your knowledge and inspire thousands of learners.</p>

                    {submitted ? (
                        <div className="mt-6 rounded-xl bg-[#eaf2e8] p-4 text-sm font-semibold text-[#355f40]">
                            ✓ Your application has been submitted. An admin will review it soon.
                        </div>
                    ) : (
                        <>
                            <p className="mb-2 mt-6 text-xs font-bold uppercase tracking-wide text-[#8a948b]">Your Qualifications</p>
                            <ul className="mb-5 space-y-1.5 text-sm text-[#344638]">
                                <li className="flex items-center gap-2">
                                    <span className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-[#eaf2e8] text-[11px] font-bold text-[#355f40]">✓</span>
                                    Subject Expertise
                                </li>
                                <li className="flex items-center gap-2">
                                    <span className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-[#eaf2e8] text-[11px] font-bold text-[#355f40]">✓</span>
                                    Teaching Experience
                                </li>
                                <li className="flex items-center gap-2">
                                    <span className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-[#eaf2e8] text-[11px] font-bold text-[#355f40]">✓</span>
                                    Resume/CV
                                </li>
                            </ul>

                            {error && <p className="mb-3 text-sm font-medium text-rose-600">{error}</p>}
                            <form onSubmit={onSubmit}>
                                <FormField label="Qualification">
                                    <input className={inputClass} value={fields.qualification} onChange={update("qualification")} />
                                </FormField>
                                <FormField label="Experience">
                                    <input className={inputClass} value={fields.experience} onChange={update("experience")} />
                                </FormField>
                                <FormField label="Expertise">
                                    <input className={inputClass} value={fields.expertise} onChange={update("expertise")} />
                                </FormField>
                                <FormField label="Bio">
                                    <textarea className={inputClass} rows={3} value={fields.bio} onChange={update("bio")} />
                                </FormField>
                                <FormField label="Resume/CV (PDF, DOC)">
                                    <label className="flex cursor-pointer flex-col items-center justify-center gap-1.5 rounded-xl border-2 border-dashed border-[#c7d6c6] bg-[#f8faf7] px-4 py-5 text-center text-xs text-[#6b7a6d] hover:border-[#9ab59b]">
                                        <span className="text-xl">📄</span>
                                        {resume ? resume.name : "Click to upload your resume"}
                                        <input type="file" className="hidden" onChange={(e) => setResume(e.target.files[0])} />
                                    </label>
                                </FormField>
                                <Button type="submit" disabled={saving} className="mt-2 w-full">
                                    {saving ? "Submitting..." : "Submit Application →"}
                                </Button>
                            </form>
                        </>
                    )}
                </div>
            </div>
        </div>
    );
}
