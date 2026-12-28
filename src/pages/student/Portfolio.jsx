import { useEffect, useState } from "react";
import * as portfolioApi from "../../api/portfolio.js";
import { apiErrorMessage } from "../../api/client.js";
import { useAuth } from "../../context/AuthContext.jsx";
import { useToast } from "../../context/ToastContext.jsx";
import { LoadingSpinner, ErrorState, EmptyState } from "../../components/Feedback.jsx";
import PageHeader from "../../components/PageHeader.jsx";
import Button from "../../components/Button.jsx";
import Icon from "../../components/Icon.jsx";

export default function Portfolio() {
    const { user } = useAuth();
    const toast = useToast();
    const [submissions, setSubmissions] = useState(null);
    const [items, setItems] = useState(null);
    const [error, setError] = useState("");

    const load = () => {
        Promise.all([portfolioApi.listMySubmissions(), portfolioApi.listMyPortfolio()])
            .then(([subs, portfolioItems]) => {
                setSubmissions(subs);
                setItems(portfolioItems);
            })
            .catch((err) => setError(apiErrorMessage(err)));
    };

    useEffect(load, []);

    const add = async (submission) => {
        try {
            await portfolioApi.addToPortfolio({ submissionId: submission.id, isPublic: false });
            toast.success("Added to your portfolio");
            load();
        } catch (err) {
            toast.error(apiErrorMessage(err));
        }
    };

    const togglePublic = async (item) => {
        try {
            await portfolioApi.updatePortfolioItem(item.id, { note: item.note, isPublic: !item.is_public });
            load();
        } catch (err) {
            toast.error(apiErrorMessage(err));
        }
    };

    const remove = async (id) => {
        try {
            await portfolioApi.removeFromPortfolio(id);
            load();
        } catch (err) {
            toast.error(apiErrorMessage(err));
        }
    };

    if (error) return <ErrorState message={error} />;
    if (!submissions || !items) return <LoadingSpinner />;

    const itemSubmissionIds = new Set(items.map((i) => i.submission_id));
    const available = submissions.filter((s) => !itemSubmissionIds.has(s.id));
    const publicUrl = `${window.location.origin}/portfolio/${user?.id}`;

    return (
        <div className="mx-auto max-w-4xl">
            <PageHeader title="Learning Portfolio" subtitle="Showcase your completed projects and assignments." />

            <div className="fade-up relative mb-6 grid items-center gap-6 overflow-hidden rounded-3xl border border-[#e7ece5] bg-gradient-to-br from-[#eef6ef] to-[#dff0e1] p-6 sm:p-8 md:grid-cols-[auto_1fr_auto]">
                <img src="/assets/illustrations/books-cap.png" alt="" className="mx-auto h-36 w-36 shrink-0 sm:h-40 sm:w-40" />
                <div className="min-w-0 text-center md:text-left">
                    <h2 className="text-xl font-bold text-[#1f2e22] sm:text-2xl">
                        Show Off Your <span className="text-[#355f40]">Best Work</span>
                    </h2>
                    <p className="mt-2 max-w-md text-sm text-[#52664f] sm:text-base">
                        Pick your graded submissions, add a note, and share the ones you're proud of with a public link.
                    </p>
                </div>
                <div className="mx-auto shrink-0 rounded-2xl bg-white/90 px-6 py-4 text-center shadow-sm md:mx-0">
                    <span className="mx-auto grid h-10 w-10 place-items-center rounded-full bg-[#eaf2e8] text-[#355f40]"><Icon name="checkCircle" className="h-5 w-5" /></span>
                    <p className="mt-2 text-2xl font-bold text-[#1f2e22]">{items.length}</p>
                    <p className="text-xs font-medium text-[#6b7a6d]">In Portfolio</p>
                </div>
            </div>

            {items.some((i) => i.is_public) && (
                <div className="mb-5 flex items-center justify-between gap-2 rounded-xl border border-[#e7ece5] bg-[#f8faf7] p-3 text-sm">
                    <span className="truncate text-[#52765b]">Shareable link: {publicUrl}</span>
                    <button
                        onClick={() => {
                            navigator.clipboard.writeText(publicUrl);
                            toast.success("Link copied");
                        }}
                        className="shrink-0 font-semibold text-[#355f40] hover:underline"
                    >
                        Copy
                    </button>
                </div>
            )}

            <h2 className="mb-3 text-lg font-bold text-[#1f2e22]">In your portfolio</h2>
            {items.length === 0 ? (
                <EmptyState title="Nothing added yet" subtitle="Add a completed submission below to start your portfolio." />
            ) : (
                <div className="mb-8 grid gap-3 sm:grid-cols-2">
                    {items.map((item) => (
                        <div key={item.id} className="rounded-2xl border border-[#e7ece5] bg-white p-4">
                            <p className="font-semibold text-[#344638]">{item.task_title}</p>
                            <p className="text-xs text-[#8a948b]">{item.course_title}</p>
                            {item.submission_description && <p className="mt-2 text-sm text-[#62706b]">{item.submission_description}</p>}
                            {item.attachment_url && (
                                <a href={item.attachment_url} target="_blank" rel="noreferrer" className="mt-2 inline-block text-xs font-semibold text-[#52765b] hover:underline">
                                    View attachment
                                </a>
                            )}
                            <div className="mt-3 flex items-center justify-between border-t border-[#f0f2ef] pt-3">
                                <button onClick={() => togglePublic(item)} className="flex items-center gap-1.5 text-xs font-semibold text-[#52765b] hover:underline">
                                    <Icon name={item.is_public ? "checkCircle" : "lock"} className="h-3.5 w-3.5" />
                                    {item.is_public ? "Public" : "Private"}
                                </button>
                                <button onClick={() => remove(item.id)} className="text-xs font-semibold text-rose-600 hover:underline">
                                    Remove
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            <h2 className="mb-3 text-lg font-bold text-[#1f2e22]">Add from your submissions</h2>
            {available.length === 0 ? (
                <EmptyState title="No eligible submissions" subtitle="Complete a task to showcase it here." />
            ) : (
                <div className="grid gap-3 sm:grid-cols-2">
                    {available.map((submission) => (
                        <div key={submission.id} className="rounded-2xl border border-[#e7ece5] bg-white p-4">
                            <p className="font-semibold text-[#344638]">{submission.task_title}</p>
                            <p className="text-xs text-[#8a948b]">{submission.course_title}</p>
                            {submission.description && <p className="mt-2 text-sm text-[#62706b]">{submission.description}</p>}
                            <Button tone="student" variant="secondary" onClick={() => add(submission)} className="mt-3 px-3 py-1.5 text-xs">
                                + Add to portfolio
                            </Button>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
