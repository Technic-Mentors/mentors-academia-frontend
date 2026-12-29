import { useEffect, useState } from "react";
import { createCourse, updateCourse } from "../api/courses.js";
import { listCategories } from "../api/categories.js";
import { apiErrorMessage } from "../api/client.js";
import FormField, { inputClass, adminInputClass, instructorInputClass, AdminUploadBox } from "./FormField.jsx";
import Button from "./Button.jsx";

const splitLines = (text) =>
    text
        .split("\n")
        .map((s) => s.trim())
        .filter(Boolean);

const joinLines = (arr) => (Array.isArray(arr) ? arr.join("\n") : "");

const emptyFields = {
    title: "",
    categoryId: "",
    level: "beginner",
    durationText: "",
    durationHours: "",
    description: "",
    outcomes: "",
    prerequisites: "",
    targetAudience: "",
    price: ""
};

/**
 * The course create/edit form, shared between the instructor's full-page
 * "new course" route, the instructor's "edit course" modal, and the admin
 * dashboard's add/edit modals - one source of truth for the fields instead
 * of duplicating them per role.
 */
export default function CourseForm({ tone = "default", course, onSaved, onCancel }) {
    const isEdit = Boolean(course);
    const [categories, setCategories] = useState([]);
    const [error, setError] = useState("");
    const [saving, setSaving] = useState(false);
    const [fields, setFields] = useState(
        course
            ? {
                  title: course.title,
                  categoryId: String(course.category_id),
                  level: course.level,
                  durationText: course.duration_text || "",
                  durationHours: course.duration_hours ?? "",
                  description: course.description || "",
                  outcomes: joinLines(course.outcomes),
                  prerequisites: joinLines(course.prerequisites),
                  targetAudience: joinLines(course.target_audience),
                  price: course.price ?? ""
              }
            : emptyFields
    );
    const [thumbnail, setThumbnail] = useState(null);
    const [preview, setPreview] = useState(course?.thumbnail_url || "");
    const fieldClass = tone === "admin" ? adminInputClass : tone === "instructor" ? instructorInputClass : inputClass;

    useEffect(() => {
        listCategories().then(setCategories).catch(() => {});
    }, []);

    useEffect(() => {
        if (!thumbnail) {
            setPreview(course?.thumbnail_url || "");
            return undefined;
        }
        const objectUrl = URL.createObjectURL(thumbnail);
        setPreview(objectUrl);
        return () => URL.revokeObjectURL(objectUrl);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [thumbnail]);

    const update = (key) => (e) => setFields((f) => ({ ...f, [key]: e.target.value }));

    const onSubmit = async (e) => {
        e.preventDefault();
        setSaving(true);
        setError("");
        try {
            const payload = {
                ...fields,
                outcomes: splitLines(fields.outcomes),
                prerequisites: splitLines(fields.prerequisites),
                targetAudience: splitLines(fields.targetAudience),
                thumbnail
            };
            const saved = isEdit ? await updateCourse(course.id, payload) : await createCourse(payload);
            onSaved(saved);
        } catch (err) {
            setError(apiErrorMessage(err));
        } finally {
            setSaving(false);
        }
    };

    return (
        <form onSubmit={onSubmit}>
            {error && <p className="mb-3 text-sm font-medium text-rose-600">{error}</p>}
            <FormField label="Title">
                <input className={fieldClass} value={fields.title} onChange={update("title")} required minLength={5} placeholder="Enter course title" />
            </FormField>
            <div className="grid gap-3 sm:grid-cols-2">
                <FormField label="Category">
                    <select className={fieldClass} value={fields.categoryId} onChange={update("categoryId")} required>
                        <option value="">Select category</option>
                        {categories.map((c) => (
                            <option key={c.id} value={c.id}>
                                {c.name}
                            </option>
                        ))}
                    </select>
                </FormField>
                <FormField label="Level">
                    <select className={fieldClass} value={fields.level} onChange={update("level")}>
                        <option value="beginner">Beginner</option>
                        <option value="intermediate">Intermediate</option>
                        <option value="advanced">Advanced</option>
                    </select>
                </FormField>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
                <FormField label="Duration">
                    <input className={fieldClass} value={fields.durationText} onChange={update("durationText")} placeholder="e.g. 6 weeks" />
                </FormField>
                <FormField label="Study time (hours, optional)">
                    <input
                        type="number"
                        min="0.5"
                        step="0.5"
                        className={fieldClass}
                        value={fields.durationHours}
                        onChange={update("durationHours")}
                        placeholder="e.g. 8"
                    />
                </FormField>
            </div>
            <p className="-mt-3 mb-4 text-[11px] text-[#929c93]">
                If study time is set, a student must spend at least this long in the course before their certificate is issued.
            </p>
            {tone === "admin" && (
                <FormField label="Price (PKR, optional)">
                    <input
                        type="number"
                        min="0"
                        step="0.01"
                        className={fieldClass}
                        value={fields.price}
                        onChange={update("price")}
                        placeholder="Leave blank for a free course"
                    />
                    <span className="mt-1.5 block text-[11px] text-[#929c93]">
                        If set, a student must upload proof of payment and be approved before they can access the course.
                    </span>
                </FormField>
            )}
            <FormField label="Description">
                <textarea className={fieldClass} rows={4} value={fields.description} onChange={update("description")} />
            </FormField>
            <FormField label="Outcomes (one per line)">
                <textarea className={fieldClass} rows={3} value={fields.outcomes} onChange={update("outcomes")} />
            </FormField>
            <FormField label="Prerequisites (one per line)">
                <textarea className={fieldClass} rows={2} value={fields.prerequisites} onChange={update("prerequisites")} />
            </FormField>
            <FormField label="Target audience (one per line)">
                <textarea className={fieldClass} rows={2} value={fields.targetAudience} onChange={update("targetAudience")} />
            </FormField>
            <FormField label="Thumbnail">
                {tone === "admin" || tone === "instructor" ? (
                    <AdminUploadBox preview={preview} onChange={(e) => setThumbnail(e.target.files?.[0] || null)} accept="image/png,image/jpeg,image/webp" />
                ) : (
                    <>
                        <input type="file" accept="image/png,image/jpeg,image/webp" onChange={(e) => setThumbnail(e.target.files?.[0] || null)} />
                        {preview && (
                            <img src={preview} alt="Thumbnail preview" className="mt-3 h-32 w-full max-w-xs rounded-xl border border-[#e4e9e3] object-cover" />
                        )}
                    </>
                )}
                <span className="mt-1.5 block text-[11px] text-[#929c93]">
                    If you don't upload one, the Mentors Academia logo is used as a placeholder until you add your own.
                </span>
            </FormField>
            <div className="flex justify-end gap-2">
                {onCancel && (
                    <Button tone={tone} type="button" variant="secondary" onClick={onCancel} disabled={saving}>
                        Cancel
                    </Button>
                )}
                <Button tone={tone} type="submit" disabled={saving}>
                    {saving ? "Saving..." : isEdit ? "Save changes" : "Create course"}
                </Button>
            </div>
        </form>
    );
}
