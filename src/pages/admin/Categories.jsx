import { useCallback, useEffect, useState } from "react";
import * as categoriesApi from "../../api/categories.js";
import { apiErrorMessage } from "../../api/client.js";
import { useToast } from "../../context/ToastContext.jsx";
import { LoadingSpinner, ErrorState, EmptyState } from "../../components/Feedback.jsx";
import Button from "../../components/Button.jsx";
import Modal from "../../components/Modal.jsx";
import ConfirmDialog from "../../components/ConfirmDialog.jsx";
import Breadcrumbs from "../../components/Breadcrumbs.jsx";
import FormField, { adminInputClass, AdminUploadBox } from "../../components/FormField.jsx";
import ActionMenu, { ActionMenuItem } from "../../components/ActionMenu.jsx";
import Pagination from "../../components/Pagination.jsx";

function downloadCategoriesCsv(categories) {
    const header = ["Name", "Description", "Courses"];
    const rows = categories.map((c) => [c.name, c.description || "", c.course_count ?? 0]);
    const csv = [header, ...rows].map((row) => row.map((v) => `"${String(v).replaceAll('"', '""')}"`).join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "categories.csv";
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
}

export default function AdminCategories() {
    const toast = useToast();
    const [categories, setCategories] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState("");
    const [search, setSearch] = useState("");
    const [page, setPage] = useState(1);
    const [limit, setLimit] = useState(10);
    const [formTarget, setFormTarget] = useState(null); // null = closed, {} = add, {id,...} = edit
    const [deleteTarget, setDeleteTarget] = useState(null);
    const [deleting, setDeleting] = useState(false);

    const load = useCallback(async () => {
        setIsLoading(true);
        setError("");
        try {
            setCategories(await categoriesApi.listCategories());
        } catch (err) {
            setError(apiErrorMessage(err));
        } finally {
            setIsLoading(false);
        }
    }, []);
    useEffect(() => {
        load();
    }, [load]);

    const confirmDelete = async () => {
        setDeleting(true);
        try {
            await categoriesApi.deleteCategory(deleteTarget.id);
            setDeleteTarget(null);
            await load();
        } catch (err) {
            toast.error(apiErrorMessage(err));
        } finally {
            setDeleting(false);
        }
    };

    if (isLoading) return <LoadingSpinner />;

    const visible = categories.filter((c) => c.name.toLowerCase().includes(search.trim().toLowerCase()));
    const totalPages = visible.length === 0 ? 0 : Math.ceil(visible.length / limit);
    const currentPage = Math.min(page, totalPages) || 1;
    const paged = visible.slice((currentPage - 1) * limit, currentPage * limit);
    const pagination = {
        currentPage,
        limit,
        totalRecords: visible.length,
        totalPages,
        hasNextPage: currentPage < totalPages,
        hasPreviousPage: currentPage > 1
    };

    return (
        <div>
            <Breadcrumbs items={[{ label: "Dashboard", to: "/admin" }, { label: "Categories" }]} />
            <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
                <div>
                    <h2 className="text-lg font-bold text-[#1f2b47]">Categories</h2>
                    <p className="mt-0.5 text-xs text-[#6b7589]">Manage categories used across the course catalogue.</p>
                </div>
                <Button tone="admin" onClick={() => setFormTarget({})} className="px-4 py-2 text-xs">
                    + Add Category
                </Button>
            </div>

            {error && (
                <div className="mb-4">
                    <ErrorState message={error} onRetry={load} />
                </div>
            )}

            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                <input
                    className={`${adminInputClass} max-w-xs`}
                    placeholder="Search categories..."
                    value={search}
                    onChange={(e) => {
                        setSearch(e.target.value);
                        setPage(1);
                    }}
                    aria-label="Search categories"
                />
                <Button
                    tone="admin"
                    variant="secondary"
                    onClick={() => downloadCategoriesCsv(visible)}
                    className="px-4 py-2 text-xs"
                >
                    ⬇ Export
                </Button>
            </div>

            {categories.length > 0 && (
                <div className="mb-4 flex flex-wrap gap-3">
                    {categories.map((category) => (
                        <div key={category.id} className="flex min-w-[150px] flex-1 items-center gap-3 rounded-xl border border-[#e9ebf1] bg-white px-4 py-3">
                            <div className="grid h-9 w-9 shrink-0 place-items-center overflow-hidden rounded-lg bg-[#eef1f8] text-xs font-semibold text-[#4a5a85]">
                                {category.image_url ? (
                                    <img src={category.image_url} alt="" className="h-full w-full object-cover" />
                                ) : (
                                    category.name?.charAt(0).toUpperCase()
                                )}
                            </div>
                            <div className="min-w-0">
                                <p className="truncate text-sm font-semibold text-[#2c3752]">{category.name}</p>
                                <p className="text-xs text-[#8a94a6]">{category.course_count ?? 0} Courses</p>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {visible.length === 0 ? (
                <EmptyState title={search ? "No categories match your search" : "No categories yet"} />
            ) : (
                <div className="overflow-hidden rounded-xl border border-[#e9ebf1] bg-white">
                    {/* Table on sm+ screens */}
                    <table className="hidden w-full text-left text-sm sm:table">
                        <thead>
                            <tr className="border-b border-[#f0f1f5] bg-[#fafbfc] text-xs font-semibold uppercase tracking-wide text-[#8a94a6]">
                                <th className="px-5 py-2.5">Image</th>
                                <th className="px-5 py-2.5">Name</th>
                                <th className="px-5 py-2.5">Description</th>
                                <th className="px-5 py-2.5">Courses</th>
                                <th className="px-5 py-2.5 text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {paged.map((category) => (
                                <tr key={category.id} className="border-b border-[#f0f1f5] last:border-0 hover:bg-[#fafbfc]">
                                    <td className="px-5 py-2.5">
                                        <div className="grid h-9 w-9 shrink-0 place-items-center overflow-hidden rounded-lg bg-[#eef1f8] text-xs font-semibold text-[#4a5a85]">
                                            {category.image_url ? (
                                                <img src={category.image_url} alt="" className="h-full w-full object-cover" />
                                            ) : (
                                                category.name?.charAt(0).toUpperCase()
                                            )}
                                        </div>
                                    </td>
                                    <td className="px-5 py-2.5 font-semibold text-[#2c3752]">{category.name}</td>
                                    <td className="px-5 py-2.5 text-[#6b7589]">{category.description || "—"}</td>
                                    <td className="px-5 py-2.5 text-[#6b7589]">{category.course_count ?? 0}</td>
                                    <td className="px-5 py-2.5 text-right">
                                        <ActionMenu tone="admin">
                                            <ActionMenuItem onClick={() => setFormTarget(category)}>Edit</ActionMenuItem>
                                            <ActionMenuItem danger onClick={() => setDeleteTarget(category)}>
                                                Delete
                                            </ActionMenuItem>
                                        </ActionMenu>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>

                    {/* Stacked cards on mobile */}
                    <div className="divide-y divide-[#f0f1f5] sm:hidden">
                        {paged.map((category) => (
                            <div key={category.id} className="p-4">
                                <div className="flex items-center gap-3">
                                    <div className="grid h-11 w-11 shrink-0 place-items-center overflow-hidden rounded-xl bg-[#eef1f8] text-sm font-semibold text-[#4a5a85]">
                                        {category.image_url ? (
                                            <img src={category.image_url} alt="" className="h-full w-full object-cover" />
                                        ) : (
                                            category.name?.charAt(0).toUpperCase()
                                        )}
                                    </div>
                                    <div className="min-w-0 flex-1">
                                        <p className="truncate font-semibold text-[#2c3752]">{category.name}</p>
                                        <p className="mt-1 text-sm text-[#8a94a6]">{category.description || "No description"}</p>
                                        <p className="mt-0.5 text-xs text-[#8a94a6]">{category.course_count ?? 0} Courses</p>
                                    </div>
                                    <ActionMenu tone="admin">
                                        <ActionMenuItem onClick={() => setFormTarget(category)}>Edit</ActionMenuItem>
                                        <ActionMenuItem danger onClick={() => setDeleteTarget(category)}>
                                            Delete
                                        </ActionMenuItem>
                                    </ActionMenu>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {visible.length > 0 && <Pagination pagination={pagination} onPageChange={setPage} onLimitChange={(n) => { setLimit(n); setPage(1); }} />}

            <CategoryFormModal target={formTarget} onClose={() => setFormTarget(null)} onSaved={load} />

            <ConfirmDialog
                tone="admin"
                open={Boolean(deleteTarget)}
                onClose={() => setDeleteTarget(null)}
                onConfirm={confirmDelete}
                busy={deleting}
                title="Delete this category?"
                description={deleteTarget ? `"${deleteTarget.name}" can't be deleted if any course still uses it.` : ""}
                confirmLabel="Delete"
            />
        </div>
    );
}

function CategoryFormModal({ target, onClose, onSaved }) {
    const [name, setName] = useState("");
    const [description, setDescription] = useState("");
    const [image, setImage] = useState(null);
    const [preview, setPreview] = useState("");
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");

    const open = Boolean(target);
    const isEdit = Boolean(target?.id);

    useEffect(() => {
        if (target) {
            setName(target.name || "");
            setDescription(target.description || "");
            setImage(null);
            setPreview(target.image_url || "");
            setError("");
        }
    }, [target]);

    useEffect(() => {
        if (!image) {
            setPreview(target?.image_url || "");
            return undefined;
        }
        const objectUrl = URL.createObjectURL(image);
        setPreview(objectUrl);
        return () => URL.revokeObjectURL(objectUrl);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [image]);

    const submit = async (event) => {
        event.preventDefault();
        setSaving(true);
        setError("");
        try {
            if (isEdit) await categoriesApi.updateCategory(target.id, { name: name.trim(), description: description.trim(), image });
            else await categoriesApi.createCategory({ name: name.trim(), description: description.trim(), image });
            await onSaved();
            onClose();
        } catch (err) {
            setError(apiErrorMessage(err));
        } finally {
            setSaving(false);
        }
    };

    return (
        <Modal open={open} onClose={onClose} title={isEdit ? "Edit category" : "Add category"} maxWidth="max-w-md">
            <form onSubmit={submit}>
                {error && <p className="mb-4 text-sm font-medium text-rose-600">{error}</p>}
                <FormField label="Category name">
                    <input className={adminInputClass} placeholder="Category Name" value={name} onChange={(e) => setName(e.target.value)} required maxLength={100} autoFocus />
                </FormField>
                <FormField label="Description (optional)">
                    <textarea className={adminInputClass} placeholder="Description" rows={3} value={description} onChange={(e) => setDescription(e.target.value)} maxLength={1000} />
                </FormField>
                <FormField label="Image (optional)">
                    <AdminUploadBox preview={preview} onChange={(e) => setImage(e.target.files?.[0] || null)} />
                </FormField>
                <div className="mt-6 flex justify-end gap-2">
                    <Button tone="admin" type="button" variant="secondary" onClick={onClose} disabled={saving}>
                        Cancel
                    </Button>
                    <Button tone="admin" type="submit" disabled={saving}>
                        {saving ? "Saving..." : isEdit ? "Save changes" : "Add category"}
                    </Button>
                </div>
            </form>
        </Modal>
    );
}
