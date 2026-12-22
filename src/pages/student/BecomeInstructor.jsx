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

    if (submitted) {
        return (
            <p className="text-green-700">
                Your application has been submitted. An admin will review it soon.
            </p>
        );
    }

    return (
        <div className="max-w-md">
            <h2 className="text-lg font-semibold mb-4">Apply to become an instructor</h2>
            {error && <p className="text-red-600 text-sm mb-3">{error}</p>}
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
                    <textarea className={inputClass} rows={4} value={fields.bio} onChange={update("bio")} />
                </FormField>
                <FormField label="Resume (PDF/Word)">
                    <input type="file" onChange={(e) => setResume(e.target.files[0])} />
                </FormField>
                <Button type="submit" disabled={saving}>
                    {saving ? "Submitting..." : "Submit application"}
                </Button>
            </form>
        </div>
    );
}
