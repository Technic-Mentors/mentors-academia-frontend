import { useEffect, useState } from "react";
import * as missionsApi from "../../api/missions.js";
import { apiErrorMessage } from "../../api/client.js";
import { useToast } from "../../context/ToastContext.jsx";
import { LoadingSpinner, ErrorState, EmptyState } from "../../components/Feedback.jsx";
import Breadcrumbs from "../../components/Breadcrumbs.jsx";
import Button from "../../components/Button.jsx";
import Modal from "../../components/Modal.jsx";
import FormField, { adminInputClass } from "../../components/FormField.jsx";
import ConfirmDialog from "../../components/ConfirmDialog.jsx";
import Pill from "../../components/Pill.jsx";
import StatCard from "../../components/StatCard.jsx";
import Icon from "../../components/Icon.jsx";

const METRIC_LABEL = {
    lessons_completed: "Lessons completed",
    quizzes_passed: "Quizzes passed",
    tasks_submitted: "Tasks submitted"
};

export default function AdminMissions() {
    const toast = useToast();
    const [builtIn, setBuiltIn] = useState(null);
    const [missions, setMissions] = useState(null);
    const [error, setError] = useState("");
    const [formTarget, setFormTarget] = useState(null);
    const [deleteTarget, setDeleteTarget] = useState(null);
    const [deleting, setDeleting] = useState(false);

    const load = () => {
        setError("");
        Promise.all([missionsApi.listBuiltInMissions(), missionsApi.listMissions()])
            .then(([builtInMissions, customMissions]) => {
                setBuiltIn(builtInMissions);
                setMissions(customMissions);
            })
            .catch((err) => setError(apiErrorMessage(err)));
    };

    useEffect(load, []);

    const toggleActive = async (mission) => {
        try {
            await missionsApi.updateMission(mission.id, { isActive: !mission.is_active });
            load();
        } catch (err) {
            toast.error(apiErrorMessage(err));
        }
    };

    const confirmDelete = async () => {
        setDeleting(true);
        try {
            await missionsApi.deleteMission(deleteTarget.id);
            setDeleteTarget(null);
            load();
        } catch (err) {
            toast.error(apiErrorMessage(err));
        } finally {
            setDeleting(false);
        }
    };

    if (error) return <ErrorState message={error} onRetry={load} />;
    if (!builtIn || !missions) return <LoadingSpinner />;

    return (
        <div>
            <Breadcrumbs items={[{ label: "Dashboard", to: "/admin" }, { label: "Missions" }]} />
            <div className="mb-4">
                <h2 className="text-lg font-bold text-[#1f2b47]">Missions</h2>
                <p className="mt-0.5 text-xs text-[#6b7589]">Daily/weekly challenges students complete for points - create your own alongside the built-in ones.</p>
            </div>

            <div className="mb-5 grid grid-cols-3 gap-3 sm:max-w-md">
                <StatCard label="Built-in" value={builtIn.length} icon={<Icon name="trophy" />} color="blue" />
                <StatCard label="Custom missions" value={missions.length} icon={<Icon name="star" />} color="purple" />
                <StatCard label="Active" value={missions.filter((m) => m.is_active).length} icon={<Icon name="checkCircle" />} color="green" />
            </div>

            <h3 className="mb-2 text-xs font-bold uppercase tracking-wide text-[#8a94a6]">Built-in missions (fixed, not editable)</h3>
            <div className="mb-6 grid gap-3 sm:grid-cols-3">
                {builtIn.map((mission) => (
                    <div key={mission.title} className="rounded-xl border border-[#e9ebf1] bg-white p-4">
                        <p className="font-semibold text-[#1f2b47]">{mission.title}</p>
                        <p className="mt-1 text-xs text-[#6b7589]">{mission.description}</p>
                        <p className="mt-2 text-xs text-[#8a94a6]">
                            {mission.period === "daily" ? "Daily" : "Weekly"} · {mission.points} pts
                        </p>
                    </div>
                ))}
            </div>

            <div className="mb-3 flex items-center justify-between">
                <h3 className="text-xs font-bold uppercase tracking-wide text-[#8a94a6]">Custom missions</h3>
                <Button tone="admin" onClick={() => setFormTarget({})} className="px-4 py-2 text-xs">
                    + Create mission
                </Button>
            </div>

            {missions.length === 0 ? (
                <EmptyState title="No custom missions yet" subtitle="Create one to give students another way to earn points." />
            ) : (
                <div className="overflow-x-auto rounded-xl border border-[#e9ebf1] bg-white">
                    <table className="w-full min-w-[640px] text-left text-sm">
                        <thead>
                            <tr className="border-b border-[#f0f1f5] bg-[#fafbfc] text-xs font-semibold uppercase tracking-wide text-[#8a94a6]">
                                <th className="px-5 py-3">Mission</th>
                                <th className="px-5 py-3">Metric</th>
                                <th className="px-5 py-3">Period</th>
                                <th className="px-5 py-3">Goal</th>
                                <th className="px-5 py-3">Points</th>
                                <th className="px-5 py-3">Status</th>
                                <th className="px-5 py-3 text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {missions.map((mission) => (
                                <tr key={mission.id} className="border-b border-[#f0f1f5] last:border-0 hover:bg-[#fafbfc]">
                                    <td className="px-5 py-4">
                                        <p className="font-semibold text-[#2c3752]">{mission.title}</p>
                                        <p className="text-xs text-[#8a94a6]">{mission.description}</p>
                                    </td>
                                    <td className="px-5 py-4 text-[#6b7589]">{METRIC_LABEL[mission.metric]}</td>
                                    <td className="px-5 py-4 capitalize text-[#6b7589]">{mission.period}</td>
                                    <td className="px-5 py-4 text-[#6b7589]">{mission.goal}</td>
                                    <td className="px-5 py-4 text-[#6b7589]">{mission.points}</td>
                                    <td className="px-5 py-4">
                                        <button onClick={() => toggleActive(mission)}>
                                            <Pill tone={mission.is_active ? "success" : "neutral"}>{mission.is_active ? "Active" : "Inactive"}</Pill>
                                        </button>
                                    </td>
                                    <td className="px-5 py-4 text-right text-xs font-semibold">
                                        <button onClick={() => setFormTarget(mission)} className="mr-3 text-[#2541a8] hover:underline">
                                            Edit
                                        </button>
                                        <button onClick={() => setDeleteTarget(mission)} className="text-rose-600 hover:underline">
                                            Delete
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}

            <MissionFormModal target={formTarget} onClose={() => setFormTarget(null)} onSaved={() => { setFormTarget(null); load(); }} />

            <ConfirmDialog
                tone="admin"
                open={Boolean(deleteTarget)}
                onClose={() => setDeleteTarget(null)}
                onConfirm={confirmDelete}
                busy={deleting}
                title="Delete this mission?"
                description="Students will no longer see or be able to complete this mission."
                confirmLabel="Delete"
            />
        </div>
    );
}

function MissionFormModal({ target, onClose, onSaved }) {
    const toast = useToast();
    const isEdit = Boolean(target?.id);
    const [fields, setFields] = useState({ title: "", description: "", metric: "lessons_completed", period: "daily", goal: 1, points: 10 });
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        if (!target) return;
        setFields({
            title: target.title || "",
            description: target.description || "",
            metric: target.metric || "lessons_completed",
            period: target.period || "daily",
            goal: target.goal ?? 1,
            points: target.points ?? 10
        });
    }, [target]);

    const save = async (e) => {
        e.preventDefault();
        setSaving(true);
        try {
            if (isEdit) await missionsApi.updateMission(target.id, fields);
            else await missionsApi.createMission(fields);
            toast.success(isEdit ? "Mission updated" : "Mission created");
            onSaved();
        } catch (err) {
            toast.error(apiErrorMessage(err));
        } finally {
            setSaving(false);
        }
    };

    return (
        <Modal open={Boolean(target)} onClose={onClose} title={isEdit ? "Edit mission" : "Create mission"} maxWidth="max-w-md">
            <form onSubmit={save}>
                <FormField label="Title">
                    <input className={adminInputClass} value={fields.title} onChange={(e) => setFields({ ...fields, title: e.target.value })} required maxLength={255} autoFocus />
                </FormField>
                <FormField label="Description">
                    <textarea className={adminInputClass} rows={2} value={fields.description} onChange={(e) => setFields({ ...fields, description: e.target.value })} required maxLength={500} />
                </FormField>
                <FormField label="Metric">
                    <select className={adminInputClass} value={fields.metric} onChange={(e) => setFields({ ...fields, metric: e.target.value })}>
                        {Object.entries(METRIC_LABEL).map(([value, label]) => (
                            <option key={value} value={value}>
                                {label}
                            </option>
                        ))}
                    </select>
                </FormField>
                <div className="grid grid-cols-3 gap-3">
                    <FormField label="Period">
                        <select className={adminInputClass} value={fields.period} onChange={(e) => setFields({ ...fields, period: e.target.value })}>
                            <option value="daily">Daily</option>
                            <option value="weekly">Weekly</option>
                        </select>
                    </FormField>
                    <FormField label="Goal">
                        <input type="number" min="1" className={adminInputClass} value={fields.goal} onChange={(e) => setFields({ ...fields, goal: e.target.value })} required />
                    </FormField>
                    <FormField label="Points">
                        <input type="number" min="1" className={adminInputClass} value={fields.points} onChange={(e) => setFields({ ...fields, points: e.target.value })} required />
                    </FormField>
                </div>
                <div className="mt-5 flex justify-end gap-2">
                    <Button tone="admin" type="button" variant="secondary" onClick={onClose} disabled={saving}>
                        Cancel
                    </Button>
                    <Button tone="admin" type="submit" disabled={saving}>
                        {saving ? "Saving..." : isEdit ? "Save changes" : "Create mission"}
                    </Button>
                </div>
            </form>
        </Modal>
    );
}
