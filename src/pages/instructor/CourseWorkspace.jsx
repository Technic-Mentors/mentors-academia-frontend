import { useCallback, useEffect, useState } from "react";
import { useParams, Outlet, NavLink } from "react-router-dom";
import * as coursesApi from "../../api/courses.js";
import * as certificatesApi from "../../api/certificates.js";
import { apiErrorMessage } from "../../api/client.js";
import { useToast } from "../../context/ToastContext.jsx";
import { LoadingSpinner, ErrorState } from "../../components/Feedback.jsx";
import Button from "../../components/Button.jsx";
import Modal from "../../components/Modal.jsx";
import CourseForm from "../../components/CourseForm.jsx";
import Pill from "../../components/Pill.jsx";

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
    { to: "tasks", label: "Tasks" }
];

/**
 * The persistent "course editor" shell: title/status/actions stay on screen
 * while Curriculum / Students / Tasks switch in the content area below via a
 * sidebar instead of full-page navigation - previously these were plain
 * buttons that routed away to a separate page with no way back.
 */
export default function CourseWorkspace() {
    const toast = useToast();
    const { slug } = useParams();
    const [course, setCourse] = useState(null);
    const [error, setError] = useState(null);
    const [editingDetails, setEditingDetails] = useState(false);

    const load = useCallback(() => {
        coursesApi
            .getCourseBySlug(slug)
            .then(setCourse)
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

    return (
        <div className="max-w-5xl">
            <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-xl font-semibold text-[#26392e]">{course.title}</h2>
                <Pill tone={STATUS_TONE[course.status]}>{course.status.replaceAll("_", " ")}</Pill>
            </div>
            {course.rejection_reason && course.status === "rejected" && (
                <p className="mb-3 text-sm text-rose-600">Admin feedback: {course.rejection_reason}</p>
            )}

            <div className="mb-6 flex flex-wrap gap-3">
                {canEditDetails && (
                    <Button variant="secondary" onClick={() => setEditingDetails(true)}>
                        Edit details
                    </Button>
                )}
                {statusAction && <Button onClick={handleStatusAction}>{statusAction.label}</Button>}
                {course.status === "published" && (
                    <Button variant="secondary" onClick={generateCertificates}>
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

            <Modal open={editingDetails} onClose={() => setEditingDetails(false)} title="Edit course details">
                <CourseForm
                    course={course}
                    onCancel={() => setEditingDetails(false)}
                    onSaved={() => {
                        setEditingDetails(false);
                        load();
                    }}
                />
            </Modal>
        </div>
    );
}
