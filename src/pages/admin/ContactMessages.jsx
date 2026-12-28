import { useState, useEffect } from "react";
import usePaginatedList from "../../hooks/usePaginatedList.js";
import * as contactApi from "../../api/contact.js";
import { apiErrorMessage } from "../../api/client.js";
import { useToast } from "../../context/ToastContext.jsx";
import { LoadingSpinner, ErrorState, EmptyState } from "../../components/Feedback.jsx";
import Pagination from "../../components/Pagination.jsx";
import Modal from "../../components/Modal.jsx";
import ConfirmDialog from "../../components/ConfirmDialog.jsx";
import Button from "../../components/Button.jsx";
import Breadcrumbs from "../../components/Breadcrumbs.jsx";
import Pill from "../../components/Pill.jsx";
import FormField, { adminInputClass } from "../../components/FormField.jsx";
import ActionMenu, { ActionMenuItem } from "../../components/ActionMenu.jsx";
import DateRangeFilter from "../../components/DateRangeFilter.jsx";
import SearchFilterBar, { FilterIconButton, useFilterToggle } from "../../components/FilterPanel.jsx";

function truncate(text, max = 70) {
    if (!text) return "";
    return text.length > max ? `${text.slice(0, max)}...` : text;
}

export default function ContactMessages() {
    const toast = useToast();
    const { data, pagination, isLoading, error, params, setPage, setLimit, setFilter, refetch } = usePaginatedList(contactApi.listContactMessages, { limit: 10 });
    const [filtersOpen, setFiltersOpen] = useFilterToggle();
    const [viewTarget, setViewTarget] = useState(null);
    const [replyTarget, setReplyTarget] = useState(null);
    const [deleteTarget, setDeleteTarget] = useState(null);
    const [deleting, setDeleting] = useState(false);

    const markRead = async (id) => {
        try { await contactApi.markContactMessageRead(id); refetch(); }
        catch (err) { toast.error(apiErrorMessage(err)); }
    };

    const confirmDelete = async () => {
        setDeleting(true);
        try {
            await contactApi.deleteContactMessage(deleteTarget.id);
            setDeleteTarget(null);
            refetch();
        } catch (err) {
            toast.error(apiErrorMessage(err));
        } finally {
            setDeleting(false);
        }
    };

    if (isLoading) return <LoadingSpinner />;
    if (error) return <ErrorState message={error} onRetry={refetch} />;

    return (
        <div>
            <Breadcrumbs items={[{ label: "Dashboard", to: "/admin" }, { label: "Contact messages" }]} />
            <div className="fade-up relative mb-4 flex items-center justify-between gap-4 overflow-hidden rounded-2xl border border-[#e4e9f5] bg-gradient-to-br from-[#eef2fb] to-[#e4ecfa] px-5 py-4">
                <div>
                    <h2 className="text-2xl font-semibold tracking-tight text-[#1f2b47]">Contact messages</h2>
                    <p className="mt-1 text-sm text-[#6b7589]">Read and manage messages submitted through the public website.</p>
                </div>
                <img src="/assets/admin/contact-messages.png" alt="" className="hidden h-20 w-auto shrink-0 object-contain sm:block" />
            </div>

            <div className="mb-3 flex flex-wrap items-end justify-end gap-4">
                <FilterIconButton open={filtersOpen} onClick={() => setFiltersOpen((v) => !v)} />
            </div>

            <div className="mb-4">
                <SearchFilterBar
                    open={filtersOpen}
                    filters={
                        <>
                            <select
                                aria-label="Filter contact messages"
                                value={params.status || ""}
                                onChange={(e) => setFilter("status", e.target.value || undefined)}
                                className="rounded-full border border-[#e4e7ec] bg-white px-3 py-1.5 text-sm font-medium text-[#44546b] outline-none focus:border-[#F69133]"
                            >
                                <option value="">All messages</option>
                                <option value="new">Unread</option>
                                <option value="read">Read</option>
                            </select>
                            <DateRangeFilter dateFrom={params.dateFrom} dateTo={params.dateTo} onChange={setFilter} />
                        </>
                    }
                />
            </div>

            {data.length === 0 ? (
                <div className="rounded-xl border border-dashed border-[#e4e7ec] bg-white">
                    <EmptyState title="No contact messages" subtitle="Messages sent from the public contact form will appear here." />
                </div>
            ) : (
                <div className="overflow-x-auto rounded-xl border border-[#e9ebf1] bg-white">
                    <table className="w-full min-w-[760px] text-left text-sm">
                        <thead>
                            <tr className="border-b border-[#f0f1f5] bg-[#fafbfc] text-xs font-semibold uppercase tracking-wide text-[#8a94a6]">
                                <th className="px-5 py-3">From</th>
                                <th className="px-5 py-3">Subject / message</th>
                                <th className="px-5 py-3">Date</th>
                                <th className="px-5 py-3">Status</th>
                                <th className="px-5 py-3 text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {data.map((item) => (
                                <tr key={item.id} className="cursor-pointer border-b border-[#f0f1f5] last:border-0 hover:bg-[#fafbfc]" onClick={() => setViewTarget(item)}>
                                    <td className="px-5 py-4">
                                        <p className="font-semibold text-[#2c3752]">{item.name}</p>
                                        <p className="text-xs text-[#8a94a6]">{item.email}</p>
                                    </td>
                                    <td className="px-5 py-4">
                                        <p className="font-medium text-[#2c3752]">{item.subject || "No subject"}</p>
                                        <p className="text-xs text-[#8a94a6]">{truncate(item.message)}</p>
                                    </td>
                                    <td className="px-5 py-4 text-xs text-[#8a94a6]">{item.created_at ? new Date(item.created_at).toLocaleDateString() : ""}</td>
                                    <td className="px-5 py-4">
                                        <Pill tone={item.status === "new" ? "warning" : "neutral"}>{item.status === "new" ? "Unread" : "Read"}</Pill>
                                    </td>
                                    <td className="px-5 py-4 text-right" onClick={(e) => e.stopPropagation()}>
                                        <ActionMenu tone="admin">
                                            <ActionMenuItem onClick={() => setReplyTarget(item)}>Reply</ActionMenuItem>
                                            {item.status === "new" && <ActionMenuItem onClick={() => markRead(item.id)}>Mark read</ActionMenuItem>}
                                            <ActionMenuItem danger onClick={() => setDeleteTarget(item)}>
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

            <ViewMessageModal
                message={viewTarget}
                onClose={() => setViewTarget(null)}
                onReply={(item) => {
                    setViewTarget(null);
                    setReplyTarget(item);
                }}
            />

            <ReplyModal message={replyTarget} onClose={() => setReplyTarget(null)} onSent={refetch} />

            <ConfirmDialog
                tone="admin"
                open={Boolean(deleteTarget)}
                onClose={() => setDeleteTarget(null)}
                onConfirm={confirmDelete}
                busy={deleting}
                title="Delete this message?"
                description={deleteTarget ? `This permanently deletes the message from ${deleteTarget.name}.` : ""}
                confirmLabel="Delete"
            />
        </div>
    );
}

function ViewMessageModal({ message, onClose, onReply }) {
    return (
        <Modal open={Boolean(message)} onClose={onClose} title={message?.subject || "Message"}>
            {message && (
                <div>
                    <p className="text-sm text-[#6b7589]">
                        From <span className="font-semibold text-[#2c3752]">{message.name}</span> · {message.email}
                    </p>
                    <p className="mt-4 whitespace-pre-wrap rounded-xl bg-[#f6f7fa] p-4 text-sm leading-6 text-[#44546b]">{message.message}</p>
                    <div className="mt-6 flex justify-end gap-2">
                        <Button tone="admin" variant="secondary" onClick={onClose}>
                            Close
                        </Button>
                        <Button tone="admin" onClick={() => onReply(message)}>
                            Reply
                        </Button>
                    </div>
                </div>
            )}
        </Modal>
    );
}

function ReplyModal({ message, onClose, onSent }) {
    const toast = useToast();
    const [subject, setSubject] = useState("");
    const [body, setBody] = useState("");
    const [sending, setSending] = useState(false);
    const [error, setError] = useState("");

    const open = Boolean(message);

    // Reset the draft each time a different message is opened for reply.
    useEffect(() => {
        if (message) {
            setSubject(`Re: ${message.subject || "Your message to Mentors Academia"}`);
            setBody("");
            setError("");
        }
    }, [message?.id]);

    const handleClose = () => {
        setSubject("");
        setBody("");
        setError("");
        onClose();
    };

    const send = async (event) => {
        event.preventDefault();
        setSending(true);
        setError("");
        try {
            const res = await contactApi.replyToContactMessage(message.id, { subject, message: body });
            onSent();
            toast.success(res.message || "Reply sent.");
            handleClose();
        } catch (err) {
            setError(apiErrorMessage(err));
        } finally {
            setSending(false);
        }
    };

    return (
        <Modal open={open} onClose={handleClose} title={message ? `Reply to ${message.name}` : "Reply"}>
            {message && (
                <form onSubmit={send}>
                    <p className="mb-4 rounded-xl bg-[#f6f7fa] p-3 text-xs text-[#6b7589]">
                        Sending to <span className="font-semibold text-[#2c3752]">{message.email}</span> via the platform's own email service - no email client needed on your side.
                    </p>
                    <p className="mb-4 max-h-28 overflow-y-auto whitespace-pre-wrap rounded-xl border border-[#e9ebf1] p-3 text-xs text-[#8a94a6]">
                        Original message: {message.message}
                    </p>
                    {error && <p className="mb-4 text-sm font-medium text-rose-600">{error}</p>}
                    <FormField label="Subject">
                        <input className={adminInputClass} value={subject} onChange={(e) => setSubject(e.target.value)} required maxLength={255} />
                    </FormField>
                    <FormField label="Your reply">
                        <textarea
                            className={adminInputClass}
                            rows={6}
                            value={body}
                            onChange={(e) => setBody(e.target.value)}
                            required
                            maxLength={5000}
                            placeholder="Write your reply..."
                        />
                    </FormField>
                    <div className="mt-6 flex justify-end gap-2">
                        <Button tone="admin" type="button" variant="secondary" onClick={handleClose} disabled={sending}>
                            Cancel
                        </Button>
                        <Button tone="admin" type="submit" disabled={sending}>
                            {sending ? "Sending..." : "Send reply"}
                        </Button>
                    </div>
                </form>
            )}
        </Modal>
    );
}
