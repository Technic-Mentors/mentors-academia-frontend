import { useEffect, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import * as messagingApi from "../../api/messaging.js";
import { apiErrorMessage } from "../../api/client.js";
import { useAuth } from "../../context/AuthContext.jsx";
import { useToast } from "../../context/ToastContext.jsx";
import { LoadingSpinner, ErrorState, EmptyState } from "../../components/Feedback.jsx";
import Breadcrumbs from "../../components/Breadcrumbs.jsx";
import Button from "../../components/Button.jsx";
import PageHeader from "../../components/PageHeader.jsx";

export default function Messages({ tone = "instructor", breadcrumbs }) {
    const toast = useToast();
    const [searchParams, setSearchParams] = useSearchParams();
    const [conversations, setConversations] = useState(null);
    const [error, setError] = useState("");
    const activeId = searchParams.get("conversation");

    const load = () => {
        messagingApi.listMyConversations().then(setConversations).catch((err) => setError(apiErrorMessage(err)));
    };

    useEffect(load, []);

    // Not real-time (no socket.io/websocket in this project - every API call
    // here is plain request/response) - this just re-polls the conversation
    // list every few seconds so unread counts/last-message previews stay
    // reasonably fresh without a manual page refresh.
    useEffect(() => {
        const interval = setInterval(load, 5000);
        return () => clearInterval(interval);
    }, []);

    if (error) return <ErrorState message={error} />;
    if (!conversations) return <LoadingSpinner />;

    const active = conversations.find((c) => String(c.id) === activeId) || conversations[0];

    return (
        <div>
            {breadcrumbs && <Breadcrumbs items={breadcrumbs} />}

            {tone === "student" ? (
                <PageHeader title="Messages" subtitle="Conversations with your instructors, in one place." />
            ) : tone === "admin" ? (
                <div className="fade-up relative mb-5 flex items-center justify-between gap-4 overflow-hidden rounded-2xl border border-[#e4e9f5] bg-gradient-to-br from-[#eef2fb] to-[#e4ecfa] px-5 py-4">
                    <div>
                        <h2 className="text-2xl font-semibold tracking-tight text-[#1f2b47]">Messages</h2>
                        <p className="mt-1 text-sm text-[#6b7589]">Conversations between instructors and their students.</p>
                    </div>
                    <img src="/assets/admin/contact-messages.png" alt="" className="hidden h-20 w-auto shrink-0 object-contain sm:block" />
                </div>
            ) : (
                <div className="mb-5">
                    <p className="text-xs font-bold uppercase tracking-[.18em] text-[#71927b]">Stay in touch</p>
                    <h2 className="mt-2 text-2xl font-semibold tracking-tight text-[#26392e]">Messages</h2>
                    <p className="mt-1 text-sm text-[#7b877d]">Conversations with your enrolled students.</p>
                </div>
            )}

            {conversations.length === 0 ? (
                <EmptyState title="No conversations yet" subtitle="Conversations started with you will show up here." />
            ) : (
                <div className="grid gap-4 lg:grid-cols-[280px_1fr]">
                    <div className="space-y-1.5">
                        {conversations.map((c) => (
                            <button
                                key={c.id}
                                onClick={() => setSearchParams({ conversation: c.id })}
                                className={`block w-full rounded-xl border p-3 text-left transition ${
                                    active?.id === c.id ? "border-[#9ab59b] bg-[#f4f8f2]" : "border-[#e7ece5] bg-white hover:bg-[#fafbf8]"
                                }`}
                            >
                                <div className="flex items-center justify-between gap-2">
                                    <p className="truncate text-sm font-semibold text-[#344638]">{c.other_name}</p>
                                    {c.unread_count > 0 && (
                                        <span className="shrink-0 grid h-5 min-w-5 place-items-center rounded-full bg-[#355f40] px-1 text-[10px] font-bold text-white">
                                            {c.unread_count}
                                        </span>
                                    )}
                                </div>
                                <p className="truncate text-xs text-[#8a948b]">{c.course_title}</p>
                                {c.last_message && <p className="mt-1 truncate text-xs text-[#6b7589]">{c.last_message}</p>}
                            </button>
                        ))}
                    </div>

                    {active && <Thread key={active.id} conversation={active} tone={tone} onSent={load} toast={toast} />}
                </div>
            )}
        </div>
    );
}

const OWN_BUBBLE_COLOR = { student: "#355f40", admin: "#F69133", instructor: "#244438" };

function Thread({ conversation, tone, onSent, toast }) {
    const { user } = useAuth();
    const [messages, setMessages] = useState(null);
    const [body, setBody] = useState("");
    const [sending, setSending] = useState(false);
    const scrollRef = useRef(null);

    const load = () => {
        messagingApi.listMessages(conversation.id).then((data) => setMessages(data.messages)).catch(() => setMessages([]));
    };

    useEffect(load, [conversation.id]);

    // Same "not real-time, just re-polled" approach as the conversation list
    // above - keeps an open thread showing the other person's replies within
    // a few seconds without the student/instructor having to reopen it.
    useEffect(() => {
        const interval = setInterval(load, 4000);
        return () => clearInterval(interval);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [conversation.id]);

    useEffect(() => {
        if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }, [messages]);

    const send = async (e) => {
        e.preventDefault();
        if (!body.trim()) return;
        setSending(true);
        try {
            await messagingApi.sendMessage(conversation.id, body.trim());
            setBody("");
            load();
            onSent();
        } catch (err) {
            toast.error(apiErrorMessage(err));
        } finally {
            setSending(false);
        }
    };

    const ownColor = OWN_BUBBLE_COLOR[tone] || OWN_BUBBLE_COLOR.instructor;

    return (
        <div className="flex h-[60vh] flex-col rounded-2xl border border-[#e7ece5] bg-white">
            <div className="border-b border-[#f0f2ef] p-4">
                <p className="font-semibold text-[#344638]">{conversation.other_name}</p>
                <p className="text-xs text-[#8a948b]">{conversation.course_title}</p>
            </div>
            <div ref={scrollRef} className="flex-1 space-y-3 overflow-y-auto p-4">
                {!messages ? (
                    <p className="text-sm text-[#8a948b]">Loading...</p>
                ) : messages.length === 0 ? (
                    <p className="text-sm text-[#8a948b]">No messages yet - say hello.</p>
                ) : (
                    messages.map((m) => {
                        const isOwn = m.sender_id === user?.id;
                        return (
                            <div key={m.id} className={`flex ${isOwn ? "justify-end" : "justify-start"}`}>
                                <div
                                    className={`max-w-[75%] rounded-2xl p-3 ${isOwn ? "rounded-br-sm text-white" : "rounded-bl-sm bg-[#f8faf7] text-[#344638]"}`}
                                    style={isOwn ? { backgroundColor: ownColor } : undefined}
                                >
                                    <p className="text-sm">{m.body}</p>
                                    <p className={`mt-1 text-[10px] ${isOwn ? "text-white/75" : "text-[#8a948b]"}`}>{new Date(m.created_at).toLocaleString()}</p>
                                </div>
                            </div>
                        );
                    })
                )}
            </div>
            <form onSubmit={send} className="flex gap-2 border-t border-[#f0f2ef] p-3">
                <input
                    className="flex-1 rounded-full border border-[#dbe3da] px-4 py-2 text-sm outline-none focus:border-[#9ab59b]"
                    placeholder="Write a message..."
                    value={body}
                    onChange={(e) => setBody(e.target.value)}
                    maxLength={2000}
                />
                <Button tone={tone} type="submit" disabled={sending || !body.trim()} className="px-4 py-2 text-sm">
                    Send
                </Button>
            </form>
        </div>
    );
}
