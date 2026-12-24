import { useEffect, useState } from "react";
import * as instructorsApi from "../../api/instructors.js";
import * as categoriesApi from "../../api/categories.js";
import * as platformApi from "../../api/platform.js";
import { apiErrorMessage } from "../../api/client.js";
import Button from "../../components/Button.jsx";

const EXPERIENCE_LEVELS = ["Less than 1 year", "1-3 years", "3-5 years", "5+ years"];
const BENEFITS = ["Create and sell courses", "Grow your audience", "Earn revenue"];

function Icon({ path, className = "h-4 w-4" }) {
    return (
        <svg aria-hidden="true" viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
            {path}
        </svg>
    );
}

const bookIcon = <Icon path={<><path d="M4 19.5V5a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v14.5" /><path d="M4 19.5A1.5 1.5 0 0 0 5.5 21H19a1 1 0 0 0 1-1v-1H6a2 2 0 0 0-2 2Z" /></>} />;
const calendarIcon = <Icon path={<><rect x="3.5" y="4.5" width="17" height="16" rx="2" /><path d="M3.5 9.5h17" /><path d="M8 3v3" /><path d="M16 3v3" /></>} />;
const uploadIcon = <Icon path={<><path d="M12 15V4" /><path d="m7 9 5-5 5 5" /><path d="M4 16v2.5A2.5 2.5 0 0 0 6.5 21h11a2.5 2.5 0 0 0 2.5-2.5V16" /></>} className="h-5 w-5" />;
const sendIcon = <Icon path={<><path d="m3 11 18-8-8 18-2.5-7.5L3 11Z" /></>} className="h-4 w-4" />;
const peopleIcon = <Icon path={<><circle cx="9" cy="8" r="3" /><path d="M3.5 19c0-3 2.5-5 5.5-5s5.5 2 5.5 5" /><circle cx="17.5" cy="9" r="2.3" /><path d="M15.5 19c0-2.3 1.8-4.1 4-4.4" /></>} className="h-5 w-5" />;

export default function BecomeInstructor() {
    const [categories, setCategories] = useState([]);
    const [stats, setStats] = useState(null);
    const [fields, setFields] = useState({ qualification: "", experience: "", expertise: "", bio: "" });
    const [resume, setResume] = useState(null);
    const [submitted, setSubmitted] = useState(false);
    const [error, setError] = useState("");
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        categoriesApi.listCategories().then(setCategories).catch(() => {});
        platformApi.getPlatformStats().then(setStats).catch(() => {});
    }, []);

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

    const selectClass =
        "w-full appearance-none rounded-xl border border-[#dce5dc] bg-white py-2.5 pl-9 pr-8 text-sm text-[#344638] outline-none transition focus:border-[#9ab59b] focus:ring-4 focus:ring-[#eaf2e8]";

    return (
        <div className="mx-auto max-w-5xl space-y-5">
            <div className="relative flex flex-col items-center gap-6 overflow-hidden rounded-3xl border border-[#d8e4d8] bg-gradient-to-br from-[#eaf2e8] to-[#d9ecd9] p-6 sm:flex-row sm:p-8">
                <img src="/assets/illustrations/student-laptop.png" alt="" className="h-28 w-28 shrink-0 sm:h-36 sm:w-36" />
                <div className="min-w-0 flex-1 text-center sm:text-left">
                    <h1 className="text-2xl font-bold tracking-tight text-[#1f2e22] sm:text-3xl">
                        Join Our <span className="text-[#355f40]">Instructor</span> Team
                    </h1>
                    <p className="mt-2 text-sm text-[#52664f] sm:text-base">Share your knowledge and inspire thousands of learners.</p>
                    <div className="mt-4 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-sm font-medium text-[#344638] sm:justify-start">
                        {BENEFITS.map((item) => (
                            <span key={item} className="flex items-center gap-1.5">
                                <span className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-[#355f40] text-[10px] text-white">✓</span>
                                {item}
                            </span>
                        ))}
                    </div>
                    {!submitted && (
                        <a
                            href="#qualifications"
                            className="mt-5 inline-flex items-center gap-2 rounded-full bg-[#1f3b2b] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#2a4d38]"
                        >
                            Apply Now <span aria-hidden="true">→</span>
                        </a>
                    )}
                </div>
                <div className="shrink-0 rounded-2xl bg-white/90 p-5 text-center shadow-sm">
                    <span className="mx-auto grid h-10 w-10 place-items-center rounded-full bg-[#eaf2e8] text-[#355f40]">{peopleIcon}</span>
                    <p className="mt-2 text-2xl font-bold text-[#1f2e22]">
                        {stats ? `${stats.enrolledStudents >= 1000 ? `${Math.floor(stats.enrolledStudents / 1000)}K+` : stats.enrolledStudents}` : "—"}
                    </p>
                    <p className="text-xs font-medium text-[#6b7a6d]">Active Learners</p>
                </div>
            </div>

            <div id="qualifications" className="rounded-2xl border border-[#e7ece5] bg-white p-6 sm:p-8">
                {submitted ? (
                    <div className="rounded-xl bg-[#eaf2e8] p-4 text-sm font-semibold text-[#355f40]">
                        ✓ Your application has been submitted. An admin will review it soon.
                    </div>
                ) : (
                    <>
                        <div className="mb-6 flex items-center gap-3">
                            <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-[#1f3b2b] text-lg">
                                <Icon path={<><path d="M2 8 12 3l10 5-10 5-10-5Z" /><path d="M6 10.5V15c0 1.5 2.7 3 6 3s6-1.5 6-3v-4.5" /><path d="M21 8v6" /></>} className="h-5 w-5 text-white" />
                            </span>
                            <div>
                                <h2 className="font-bold text-[#1f2e22]">Your Qualifications</h2>
                                <p className="text-xs text-[#6b7a6d]">Tell us about your expertise and experience. This helps us review your application.</p>
                            </div>
                        </div>

                        {error && <p className="mb-4 text-sm font-medium text-rose-600">{error}</p>}

                        <form onSubmit={onSubmit} className="space-y-5">
                            <div className="grid gap-5 sm:grid-cols-3">
                                <label className="block">
                                    <span className="mb-1.5 block text-sm font-semibold text-[#344638]">
                                        Subject Expertise <span className="text-rose-500">*</span>
                                    </span>
                                    <div className="relative">
                                        <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#8a948b]">{bookIcon}</span>
                                        <select required value={fields.expertise} onChange={update("expertise")} className={selectClass}>
                                            <option value="">Select your subject area</option>
                                            {categories.map((c) => (
                                                <option key={c.id} value={c.name}>
                                                    {c.name}
                                                </option>
                                            ))}
                                        </select>
                                    </div>
                                </label>

                                <label className="block">
                                    <span className="mb-1.5 block text-sm font-semibold text-[#344638]">
                                        Teaching Experience <span className="text-rose-500">*</span>
                                    </span>
                                    <div className="relative">
                                        <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#8a948b]">{calendarIcon}</span>
                                        <select required value={fields.experience} onChange={update("experience")} className={selectClass}>
                                            <option value="">Select experience level</option>
                                            {EXPERIENCE_LEVELS.map((level) => (
                                                <option key={level} value={level}>
                                                    {level}
                                                </option>
                                            ))}
                                        </select>
                                    </div>
                                </label>

                                <label className="block">
                                    <span className="mb-1.5 block text-sm font-semibold text-[#344638]">
                                        Resume/CV (PDF, DOC) <span className="text-rose-500">*</span>
                                    </span>
                                    <label className="flex h-[42px] cursor-pointer items-center gap-2 rounded-xl border-2 border-dashed border-[#c7d6c6] bg-[#f8faf7] px-3 text-xs text-[#6b7a6d] hover:border-[#9ab59b]">
                                        <span className="text-[#8a948b]">{uploadIcon}</span>
                                        <span className="truncate">{resume ? resume.name : "Click to upload your resume"}</span>
                                        <input type="file" required accept=".pdf,.doc,.docx" className="hidden" onChange={(e) => setResume(e.target.files[0])} />
                                    </label>
                                    <span className="mt-1 block text-[11px] text-[#9aa89b]">PDF, DOC (Max 5MB)</span>
                                </label>
                            </div>

                            <div className="grid gap-5 sm:grid-cols-2">
                                <label className="block">
                                    <span className="mb-1.5 block text-sm font-semibold text-[#344638]">
                                        Expertise Description <span className="text-rose-500">*</span>
                                    </span>
                                    <textarea
                                        required
                                        rows={4}
                                        maxLength={500}
                                        placeholder="Tell us about your teaching experience, skills and subjects you can teach..."
                                        value={fields.qualification}
                                        onChange={update("qualification")}
                                        className="w-full rounded-xl border border-[#dce5dc] bg-white px-4 py-3 text-sm text-[#344638] outline-none transition placeholder:text-[#a7b3a8] focus:border-[#9ab59b] focus:ring-4 focus:ring-[#eaf2e8]"
                                    />
                                    <span className="mt-1 block text-right text-[11px] text-[#9aa89b]">{fields.qualification.length}/500</span>
                                </label>

                                <label className="block">
                                    <span className="mb-1.5 block text-sm font-semibold text-[#344638]">
                                        Bio <span className="text-rose-500">*</span>
                                    </span>
                                    <textarea
                                        required
                                        rows={4}
                                        maxLength={500}
                                        placeholder="A short bio about yourself..."
                                        value={fields.bio}
                                        onChange={update("bio")}
                                        className="w-full rounded-xl border border-[#dce5dc] bg-white px-4 py-3 text-sm text-[#344638] outline-none transition placeholder:text-[#a7b3a8] focus:border-[#9ab59b] focus:ring-4 focus:ring-[#eaf2e8]"
                                    />
                                    <span className="mt-1 block text-right text-[11px] text-[#9aa89b]">{fields.bio.length}/500</span>
                                </label>
                            </div>

                            <Button tone="student" type="submit" disabled={saving} className="inline-flex items-center gap-2">
                                {sendIcon} {saving ? "Submitting..." : "Submit Application"}
                            </Button>
                        </form>
                    </>
                )}
            </div>
        </div>
    );
}
