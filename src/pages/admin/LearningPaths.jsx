import { useState, useEffect } from "react";
import usePaginatedList from "../../hooks/usePaginatedList.js";
import * as learningPathsApi from "../../api/learningPaths.js";
import * as coursesApi from "../../api/courses.js";
import { apiErrorMessage } from "../../api/client.js";
import { useToast } from "../../context/ToastContext.jsx";
import { LoadingSpinner, ErrorState, EmptyState } from "../../components/Feedback.jsx";
import Button from "../../components/Button.jsx";
import Modal from "../../components/Modal.jsx";
import ConfirmDialog from "../../components/ConfirmDialog.jsx";
import Pagination from "../../components/Pagination.jsx";
import Breadcrumbs from "../../components/Breadcrumbs.jsx";
import FormField, { inputClass } from "../../components/FormField.jsx";
import ActionMenu, { ActionMenuItem } from "../../components/ActionMenu.jsx";
import DateRangeFilter from "../../components/DateRangeFilter.jsx";
import SearchFilterBar, { FilterIconButton, useFilterToggle } from "../../components/FilterPanel.jsx";

export default function AdminLearningPaths() {
    const toast = useToast();
    const { data: paths, pagination, isLoading, error, params, setPage, setLimit, setFilter, refetch } = usePaginatedList(
        learningPathsApi.listPathsForAdmin,
        {}
    );
    const [formTarget, setFormTarget] = useState(null); // null = closed, {} = add, {id,...} = edit
    const [coursesTarget, setCoursesTarget] = useState(null);
    const [deleteTarget, setDeleteTarget] = useState(null);
    const [deleting, setDeleting] = useState(false);
    const [filtersOpen, setFiltersOpen] = useFilterToggle();

    const togglePublish = async (path) => {
        try {
            await learningPathsApi.updatePath(path.id, { status: path.status === "published" ? "draft" : "published" });
            refetch();
        } catch (err) {
            toast.error(apiErrorMessage(err));
        }
    };

    const confirmDelete = async () => {
        setDeleting(true);
        try {
            await learningPathsApi.deletePath(deleteTarget.id);
            setDeleteTarget(null);
            await refetch();
        } catch (err) {
            toast.error(apiErrorMessage(err));
        } finally {
            setDeleting(false);
        }
    };

    if (isLoading) return <LoadingSpinner />;

    return (
        <div>
            <Breadcrumbs items={[{ label: "Dashboard", to: "/admin" }, { label: "Learning paths" }]} />
            <div className="mb-4 flex flex-wrap items-end justify-between gap-4">
                <div>
                    <h2 className="text-2xl font-semibold tracking-tight text-[#1f2b47]">Learning paths</h2>
                    <p className="mt-1 text-sm text-[#6b7589]">
                        Bundle several published courses into a sequential specialization. Completing every course in a
                        path issues a combined specialization certificate.
                    </p>
                </div>
                <div className="flex items-center gap-2">
                    <Button tone="admin" onClick={() => setFormTarget({})}>
                        + Add learning path
                    </Button>
                    <FilterIconButton open={filtersOpen} onClick={() => setFiltersOpen((v) => !v)} />
                </div>
            </div>

            {error && (
                <div className="mb-4">
                    <ErrorState message={error} onRetry={refetch} />
                </div>
            )}

            <div className="mb-4">
                <SearchFilterBar open={filtersOpen} filters={<DateRangeFilter dateFrom={params.dateFrom} dateTo={params.dateTo} onChange={setFilter} />} />
            </div>

            {paths.length === 0 ? (
                <EmptyState title="No learning paths yet" subtitle="Create one to bundle courses into a specialization." />
            ) : (
                <div className="overflow-x-auto rounded-xl border border-[#e9ebf1] bg-white">
                    <table className="w-full min-w-[640px] text-left text-sm">
                        <thead>
                            <tr className="border-b border-[#f0f1f5] bg-[#fafbfc] text-xs font-semibold uppercase tracking-wide text-[#8a94a6]">
                                <th className="px-5 py-3">Title</th>
                                <th className="px-5 py-3">Status</th>
                                <th className="px-5 py-3 text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {paths.map((path) => (
                                <tr key={path.id} className="border-b border-[#f0f1f5] last:border-0 hover:bg-[#fafbfc]">
                                    <td className="px-5 py-4">
                                        <p className="font-semibold text-[#2c3752]">{path.title}</p>
                                        <p className="mt-0.5 truncate text-xs text-[#8a94a6]">{path.description || "—"}</p>
                                    </td>
                                    <td className="px-5 py-4">
                                        <span
                                            className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${
                                                path.status === "published" ? "bg-[#e6f6ea] text-[#3aa65a]" : "bg-[#eef1f7] text-[#6b7589]"
                                            }`}
                                        >
                                            {path.status}
                                        </span>
                                    </td>
                                    <td className="px-5 py-4 text-right">
                                        <ActionMenu tone="admin">
                                            <ActionMenuItem onClick={() => setFormTarget(path)}>Edit</ActionMenuItem>
                                            <ActionMenuItem onClick={() => setCoursesTarget(path)}>Manage courses</ActionMenuItem>
                                            <ActionMenuItem onClick={() => togglePublish(path)}>
                                                {path.status === "published" ? "Unpublish" : "Publish"}
                                            </ActionMenuItem>
                                            <ActionMenuItem danger onClick={() => setDeleteTarget(path)}>
                                                Delete
                                            </ActionMenuItem>
                                        </ActionMenu>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
            <Pagination pagination={pagination} onPageChange={setPage} onLimitChange={setLimit} />

            <PathFormModal target={formTarget} onClose={() => setFormTarget(null)} onSaved={refetch} />
            <PathCoursesModal target={coursesTarget} onClose={() => setCoursesTarget(null)} onSaved={refetch} />

            <ConfirmDialog
                tone="admin"
                open={Boolean(deleteTarget)}
                onClose={() => setDeleteTarget(null)}
                onConfirm={confirmDelete}
                busy={deleting}
                title="Delete this learning path?"
                description={deleteTarget ? `"${deleteTarget.title}" and every student's progress on it will be removed.` : ""}
                confirmLabel="Delete"
            />
        </div>
    );
}

function PathFormModal({ target, onClose, onSaved }) {
    const [title, setTitle] = useState("");
    const [description, setDescription] = useState("");
    const [thumbnail, setThumbnail] = useState(null);
    const [preview, setPreview] = useState("");
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");

    const open = Boolean(target);
    const isEdit = Boolean(target?.id);

    useEffect(() => {
        if (target) {
            setTitle(target.title || "");
            setDescription(target.description || "");
            setThumbnail(null);
            setPreview(target.thumbnail_url || "");
            setError("");
        }
    }, [target]);

    useEffect(() => {
        if (!thumbnail) {
            setPreview(target?.thumbnail_url || "");
            return undefined;
        }
        const objectUrl = URL.createObjectURL(thumbnail);
        setPreview(objectUrl);
        return () => URL.revokeObjectURL(objectUrl);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [thumbnail]);

    const submit = async (event) => {
        event.preventDefault();
        setSaving(true);
        setError("");
        try {
            if (isEdit) await learningPathsApi.updatePath(target.id, { title: title.trim(), description: description.trim(), thumbnail });
            else await learningPathsApi.createPath({ title: title.trim(), description: description.trim(), thumbnail });
            await onSaved();
            onClose();
        } catch (err) {
            setError(apiErrorMessage(err));
        } finally {
            setSaving(false);
        }
    };

    return (
        <Modal open={open} onClose={onClose} title={isEdit ? "Edit learning path" : "Add learning path"} maxWidth="max-w-md">
            <form onSubmit={submit}>
                {error && <p className="mb-4 text-sm font-medium text-rose-600">{error}</p>}
                <FormField label="Title">
                    <input className={inputClass} value={title} onChange={(e) => setTitle(e.target.value)} required minLength={5} maxLength={255} autoFocus />
                </FormField>
                <FormField label="Description (optional)">
                    <textarea className={inputClass} rows={3} value={description} onChange={(e) => setDescription(e.target.value)} maxLength={2000} />
                </FormField>
                <FormField label="Thumbnail (optional)">
                    <div className="flex items-center gap-3">
                        <div className="grid h-14 w-14 shrink-0 place-items-center overflow-hidden rounded-xl bg-[#eef1f8] text-sm font-semibold text-[#4a5a85]">
                            {preview ? <img src={preview} alt="" className="h-full w-full object-cover" /> : <span>—</span>}
                        </div>
                        <input type="file" accept="image/*" onChange={(e) => setThumbnail(e.target.files?.[0] || null)} />
                    </div>
                </FormField>
                <div className="mt-6 flex justify-end gap-2">
                    <Button tone="admin" type="button" variant="secondary" onClick={onClose} disabled={saving}>
                        Cancel
                    </Button>
                    <Button tone="admin" type="submit" disabled={saving}>
                        {saving ? "Saving..." : isEdit ? "Save changes" : "Add learning path"}
                    </Button>
                </div>
            </form>
        </Modal>
    );
}

function PathCoursesModal({ target, onClose, onSaved }) {
    const open = Boolean(target);
    const [allCourses, setAllCourses] = useState([]);
    const [selectedIds, setSelectedIds] = useState([]);
    const [search, setSearch] = useState("");
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");

    useEffect(() => {
        if (!target) return;
        setError("");
        coursesApi.listCourses({ limit: 100 }).then((r) => setAllCourses(r.data));
        learningPathsApi.getPathBySlug(target.slug).then((path) => setSelectedIds((path.courses || []).map((c) => c.id)));
    }, [target]);

    const selectedCourses = selectedIds.map((id) => allCourses.find((c) => c.id === id)).filter(Boolean);
    const availableCourses = allCourses.filter(
        (c) => !selectedIds.includes(c.id) && c.title.toLowerCase().includes(search.trim().toLowerCase())
    );

    const add = (id) => setSelectedIds((ids) => [...ids, id]);
    const remove = (id) => setSelectedIds((ids) => ids.filter((i) => i !== id));
    const move = (index, direction) => {
        setSelectedIds((ids) => {
            const next = [...ids];
            const swapWith = index + direction;
            if (swapWith < 0 || swapWith >= next.length) return ids;
            [next[index], next[swapWith]] = [next[swapWith], next[index]];
            return next;
        });
    };

    const submit = async () => {
        if (selectedIds.length === 0) {
            setError("Add at least one course to this path");
            return;
        }
        setSaving(true);
        setError("");
        try {
            await learningPathsApi.setPathCourses(target.id, selectedIds);
            await onSaved();
            onClose();
        } catch (err) {
            setError(apiErrorMessage(err));
        } finally {
            setSaving(false);
        }
    };

    return (
        <Modal open={open} onClose={onClose} title={target ? `Courses in "${target.title}"` : "Courses"} maxWidth="max-w-2xl">
            {error && <p className="mb-3 text-sm font-medium text-rose-600">{error}</p>}
            <div className="grid gap-4 sm:grid-cols-2">
                <div>
                    <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-[#8a94a6]">In this path (in order)</p>
                    <ul className="max-h-72 space-y-1.5 overflow-y-auto rounded-xl border border-[#e9ebf1] p-2">
                        {selectedCourses.length === 0 && <li className="p-3 text-sm text-[#8a94a6]">No courses added yet.</li>}
                        {selectedCourses.map((course, index) => (
                            <li key={course.id} className="flex items-center gap-2 rounded-lg bg-[#f8faf7] p-2 text-sm">
                                <span className="min-w-0 flex-1 truncate">{course.title}</span>
                                <button type="button" onClick={() => move(index, -1)} disabled={index === 0} className="text-xs disabled:opacity-30">
                                    ↑
                                </button>
                                <button
                                    type="button"
                                    onClick={() => move(index, 1)}
                                    disabled={index === selectedCourses.length - 1}
                                    className="text-xs disabled:opacity-30"
                                >
                                    ↓
                                </button>
                                <button type="button" onClick={() => remove(course.id)} className="text-xs text-rose-600 hover:underline">
                                    Remove
                                </button>
                            </li>
                        ))}
                    </ul>
                </div>
                <div>
                    <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-[#8a94a6]">Available published courses</p>
                    <input
                        className={`${inputClass} mb-2`}
                        placeholder="Search courses..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                    />
                    <ul className="max-h-60 space-y-1.5 overflow-y-auto rounded-xl border border-[#e9ebf1] p-2">
                        {availableCourses.length === 0 && <li className="p-3 text-sm text-[#8a94a6]">No matching courses.</li>}
                        {availableCourses.map((course) => (
                            <li key={course.id} className="flex items-center gap-2 rounded-lg p-2 text-sm hover:bg-[#f8faf7]">
                                <span className="min-w-0 flex-1 truncate">{course.title}</span>
                                <button type="button" onClick={() => add(course.id)} className="text-xs font-semibold text-[#F69133] hover:underline">
                                    + Add
                                </button>
                            </li>
                        ))}
                    </ul>
                </div>
            </div>
            <div className="mt-6 flex justify-end gap-2">
                <Button tone="admin" type="button" variant="secondary" onClick={onClose} disabled={saving}>
                    Cancel
                </Button>
                <Button tone="admin" type="button" onClick={submit} disabled={saving}>
                    {saving ? "Saving..." : "Save courses"}
                </Button>
            </div>
        </Modal>
    );
}
