import { useCallback, useEffect, useState } from "react";
import { useParams, Outlet, NavLink, useNavigate } from "react-router-dom";
import * as coursesApi from "../../api/courses.js";
import * as certificatesApi from "../../api/certificates.js";
import * as reviewsApi from "../../api/reviews.js";
import * as announcementsApi from "../../api/announcements.js";
import { apiErrorMessage } from "../../api/client.js";
import { useToast } from "../../context/ToastContext.jsx";
import { LoadingSpinner, ErrorState } from "../../components/Feedback.jsx";
import Button from "../../components/Button.jsx";
import Modal from "../../components/Modal.jsx";
import CourseForm from "../../components/CourseForm.jsx";
import InstructorChip from "../../components/instructor/InstructorChip.jsx";
import CourseTopicTile from "../../components/CourseTopicTile.jsx";
import FormField, { instructorInputClass as inputClass } from "../../components/FormField.jsx";
import Icon from "../../components/Icon.jsx";
import { useInstructorPageHeader } from "../../layouts/InstructorPageHeaderContext.jsx";

const STATUS_TONE = {
    draft: "neutral",
    pending_review: "warning",
    published: "success",
    rejected: "danger",
    archived: "neutral"
};

const STATUS_ACTIONS = {
    draft: { label: "Submit for review", action: "submit" },
    rejected: { label: "Resubmit for review", action: "submit" },
    published: { label: "Archive course", action: "archive" }
};

const NAV_ITEMS = [
    { to: ".", label: "Curriculum", end: true },
    { to: "students", label: "Students" },
    { to: "tasks", label: "Tasks" },
    { to: "performance", label: "Performance" },
    { to: "engagement", label: "Engagement" }
];

/**
 * The persistent "course editor" shell: title/status/actions stay on screen
 * while Curriculum / Students / Tasks switch in the content area below via a
 * sidebar instead of full-page navigation - previously these were plain
 * buttons that routed away to a separate page with no way back.
 */
export default function CourseWorkspace() {
    const toast = useToast();
    const navigate = useNavigate();
    const { slug } = useParams();
    const [course, setCourse] = useState(null);
    const [error, setError] = useState(null);
    const [editingDetails, setEditingDetails] = useState(false);
    const [announcementsOpen, setAnnouncementsOpen] = useState(false);
    const [rating, setRating] = useState(null);
    useInstructorPageHeader({ title: course?.title || "Course workspace", description: "Manage this course's curriculum, students and settings." });

    const load = useCallback(() => {
        coursesApi
            .getCourseBySlug(slug)
            .then((c) => {
                setCourse(c);
                reviewsApi
                    .listCourseReviews(c.id, { limit: 1 })
                    .then((res) => setRating(res.summary))
                    .catch(() => setRating(null));
            })
            .catch((err) => setError(apiErrorMessage(err)));
    }, [slug]);

    useEffect(() => {
        load();
    }, [load]);

    const handleStatusAction = async () => {
        try {
            if (STATUS_ACTIONS[course.status].action === "submit") {
                await coursesApi.submitCourseForReview(course.id);
            } else {
                await coursesApi.archiveCourse(course.id);
            }
            load();
        } catch (err) {
            toast.error(apiErrorMessage(err));
        }
    };

    const generateCertificates = async () => {
        try {
            const res = await certificatesApi.generateCertificates(course.id);
            toast.success(
                res.data.length > 0
                    ? `Generated ${res.data.length} new certificate(s).`
                    : res.message || "No newly-eligible students to certify."
            );
        } catch (err) {
            toast.error(apiErrorMessage(err));
        }
    };

    if (error) return <ErrorState message={error} />;
    if (!course) return <LoadingSpinner />;

    const canEditDetails = ["draft", "rejected"].includes(course.status);
    const statusAction = STATUS_ACTIONS[course.status];
    const lessonCount = (course.curriculum || []).reduce((sum, m) => sum + (m.lessons?.length || 0), 0);

    return (
        <div className="max-w-5xl">
            <div className="mb-5 flex flex-wrap items-center gap-4 rounded-2xl border border-[#e7ece5] bg-white p-4 sm:p-5">
                <CourseTopicTile course={course} className="h-16 w-16 shrink-0 rounded-xl" />
                <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                        <h2 className="text-xl font-semibold text-[#26392e]">{course.title}</h2>
                        <InstructorChip tone={STATUS_TONE[course.status]}>{course.status.replaceAll("_", " ")}</InstructorChip>
                    </div>
                    <p className="mt-1 truncate text-sm text-[#7b877d]">{course.description}</p>
                </div>
                <Button tone="instructor" variant="secondary" onClick={() => setAnnouncementsOpen(true)}>
                    <Icon name="megaphone" className="mr-1.5 inline h-3.5 w-3.5" />
                    Announcements
                </Button>
                {canEditDetails && (
                    <Button tone="instructor" variant="secondary" onClick={() => setEditingDetails(true)}>
                        Edit Details
                    </Button>
                )}
            </div>

            {course.rejection_reason && course.status === "rejected" && (
                <p className="mb-3 text-sm text-rose-600">Admin feedback: {course.rejection_reason}</p>
            )}

            <div className="mb-5 grid grid-cols-3 gap-3 sm:max-w-sm">
                <button
                    onClick={() => navigate("students")}
                    className="rounded-xl border border-[#e7ece5] bg-white p-3 text-center transition hover:-translate-y-0.5 hover:border-[#c7d6c6] hover:shadow-sm"
                >
                    <span className="mx-auto grid h-8 w-8 place-items-center rounded-full bg-[#eaf2e8] text-[#355f40]">
                        <Icon name="users" className="h-4 w-4" />
                    </span>
                    <p className="mt-1.5 text-lg font-bold text-[#26392e]">{course.student_count ?? 0}</p>
                    <p className="text-[11px] font-semibold uppercase tracking-wide text-[#8a948b]">Students</p>
                </button>
                <div className="rounded-xl border border-[#e7ece5] bg-white p-3 text-center">
                    <span className="mx-auto grid h-8 w-8 place-items-center rounded-full bg-[#eaf2e8] text-[#355f40]">
                        <Icon name="star" className="h-4 w-4" />
                    </span>
                    <p className="mt-1.5 text-lg font-bold text-[#26392e]">{rating?.count ? `${rating.average} ★` : "—"}</p>
                    <p className="text-[11px] font-semibold uppercase tracking-wide text-[#8a948b]">Rating</p>
                </div>
                <button
                    onClick={() => navigate(".")}
                    className="rounded-xl border border-[#e7ece5] bg-white p-3 text-center transition hover:-translate-y-0.5 hover:border-[#c7d6c6] hover:shadow-sm"
                >
                    <span className="mx-auto grid h-8 w-8 place-items-center rounded-full bg-[#eaf2e8] text-[#355f40]">
                        <Icon name="book" className="h-4 w-4" />
                    </span>
                    <p className="mt-1.5 text-lg font-bold text-[#26392e]">{lessonCount}</p>
                    <p className="text-[11px] font-semibold uppercase tracking-wide text-[#8a948b]">Lessons</p>
                </button>
            </div>

            <div className="mb-6 flex flex-wrap gap-3">
                {statusAction && <Button tone="instructor" onClick={handleStatusAction}>{statusAction.label}</Button>}
                {course.status === "published" && (
                    <Button tone="instructor" variant="secondary" onClick={generateCertificates}>
                        Generate certificates
                    </Button>
                )}
            </div>

            <div className="grid gap-6 sm:grid-cols-[180px_1fr]">
                <nav className="flex gap-1 overflow-x-auto pb-1 sm:flex-col sm:overflow-visible sm:pb-0">
                    {NAV_ITEMS.map((item) => (
                        <NavLink
                            key={item.label}
                            to={item.to}
                            end={item.end}
                            className={({ isActive }) =>
                                `shrink-0 rounded-xl px-4 py-2.5 text-sm font-medium transition sm:w-full ${
                                    isActive ? "bg-[#eaf2e8] text-[#355f40]" : "text-[#69776c] hover:bg-[#f5f8f3] hover:text-[#365a3e]"
                                }`
                            }
                        >
                            {item.label}
                        </NavLink>
                    ))}
                </nav>
                <div className="min-w-0">
                    <Outlet context={{ course, reload: load }} />
                </div>
            </div>

            <Modal open={editingDetails} onClose={() => setEditingDetails(false)} title="Edit course details" tone="instructor">
                <CourseForm
                    tone="instructor"
                    course={course}
                    onCancel={() => setEditingDetails(false)}
                    onSaved={() => {
                        setEditingDetails(false);
                        load();
                    }}
                />
            </Modal>

            <AnnouncementsModal courseId={course.id} open={announcementsOpen} onClose={() => setAnnouncementsOpen(false)} />
        </div>
    );
}

function timeAgo(dateString) {
    const minutes = Math.floor((Date.now() - new Date(dateString).getTime()) / 60000);
    if (minutes < 1) return "just now";
    if (minutes < 60) return `${minutes}m ago`;
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours}h ago`;
    return `${Math.floor(hours / 24)}d ago`;
}

function AnnouncementsModal({ courseId, open, onClose }) {
    const toast = useToast();
    const [announcements, setAnnouncements] = useState([]);
    const [loading, setLoading] = useState(true);
    const [title, setTitle] = useState("");
    const [message, setMessage] = useState("");
    const [posting, setPosting] = useState(false);
    const [error, setError] = useState("");

    const load = useCallback(() => {
        if (!open) return;
        setLoading(true);
        setError("");
        announcementsApi
            .listAnnouncements(courseId)
            .then(setAnnouncements)
            .catch((err) => setError(apiErrorMessage(err)))
            .finally(() => setLoading(false));
    }, [open, courseId]);

    useEffect(() => {
        load();
    }, [load]);

    const post = async (e) => {
        e.preventDefault();
        setPosting(true);
        setError("");
        try {
            await announcementsApi.createAnnouncement(courseId, { title: title.trim(), message: message.trim() });
            setTitle("");
            setMessage("");
            load();
        } catch (err) {
            setError(apiErrorMessage(err));
        } finally {
            setPosting(false);
        }
    };

    const remove = async (id) => {
        try {
            await announcementsApi.deleteAnnouncement(id);
            load();
        } catch (err) {
            toast.error(apiErrorMessage(err));
        }
    };

    return (
        <Modal open={open} onClose={onClose} title="Announcements" maxWidth="max-w-lg" tone="instructor">
            <form onSubmit={post} className="mb-5 border-b border-[#f0f2ef] pb-5">
                {error && <p className="mb-3 text-sm font-medium text-rose-600">{error}</p>}
                <FormField label="Title">
                    <input className={inputClass} value={title} onChange={(e) => setTitle(e.target.value)} required maxLength={255} placeholder="e.g. New lesson added" />
                </FormField>
                <FormField label="Message">
                    <textarea className={inputClass} rows={3} value={message} onChange={(e) => setMessage(e.target.value)} required maxLength={2000} />
                </FormField>
                <div className="flex justify-end">
                    <Button tone="instructor" type="submit" disabled={posting || !title.trim() || !message.trim()}>
                        {posting ? "Posting..." : "Post announcement"}
                    </Button>
                </div>
            </form>

            {loading ? (
                <p className="text-sm text-[#8a948b]">Loading...</p>
            ) : announcements.length === 0 ? (
                <p className="text-sm text-[#8a948b]">No announcements posted yet.</p>
            ) : (
                <ul className="space-y-3">
                    {announcements.map((announcement) => (
                        <li key={announcement.id} className="rounded-xl bg-[#f8faf7] p-3">
                            <div className="flex items-start justify-between gap-2">
                                <div>
                                    <p className="text-sm font-semibold text-[#344638]">{announcement.title}</p>
                                    <p className="text-xs text-[#8a948b]">{timeAgo(announcement.created_at)}</p>
                                </div>
                                <button onClick={() => remove(announcement.id)} className="text-xs text-rose-600 hover:underline">
                                    Delete
                                </button>
                            </div>
                            <p className="mt-1.5 text-sm text-[#4a564c]">{announcement.message}</p>
                        </li>
                    ))}
                </ul>
            )}
        </Modal>
    );
}
