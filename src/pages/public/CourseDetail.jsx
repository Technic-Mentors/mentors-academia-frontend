import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { getCourseBySlug, getRecommendedCourses } from "../../api/courses.js";
import { enrollInCourse, listMyEnrollments } from "../../api/enrollments.js";
import { listCourseReviews, getMyReviewStatus, createReview, updateReview, deleteReview } from "../../api/reviews.js";
import * as paymentsApi from "../../api/payments.js";
import * as wishlistApi from "../../api/wishlist.js";
import { useAuth } from "../../context/AuthContext.jsx";
import { useToast } from "../../context/ToastContext.jsx";
import { apiErrorMessage } from "../../api/client.js";
import { getYoutubeEmbedUrl } from "../../utils/youtube.js";
import { LoadingSpinner, ErrorState } from "../../components/Feedback.jsx";
import Modal from "../../components/Modal.jsx";
import CourseCard from "../../components/CourseCard.jsx";

// Collapses a raw enrollment record into the handful of states the sidebar
// cares about - a cancelled/rejected enrollment is treated as "start over"
// (null) since the student can enroll/pay again from scratch.
function deriveEnrollState(enrollment) {
    if (!enrollment) return null;
    if (["cancelled", "rejected"].includes(enrollment.status)) return null;
    if (enrollment.payment_status === "pending") return "payment_pending";
    if (enrollment.payment_status === "rejected") return "payment_rejected";
    if (enrollment.status === "pending") return "pending";
    if (enrollment.status === "waitlisted") return "waitlisted";
    if (["approved", "completed"].includes(enrollment.status)) return "approved";
    return null;
}

export default function CourseDetail() {
    const { slug } = useParams(); const { user } = useAuth(); const navigate = useNavigate(); const toast = useToast();
    const [course, setCourse] = useState(null); const [reviews, setReviews] = useState({ data: [], summary: null }); const [error, setError] = useState(null); const [enrollState, setEnrollState] = useState(null);
    const [previewLesson, setPreviewLesson] = useState(null);
    const [myEnrollment, setMyEnrollment] = useState(null);
    const [payModalOpen, setPayModalOpen] = useState(false);
    const [paySettings, setPaySettings] = useState(null);
    const [payFile, setPayFile] = useState(null);
    const [paySubmitting, setPaySubmitting] = useState(false);
    const [payError, setPayError] = useState("");
    const [inWishlist, setInWishlist] = useState(false);
    const [wishlistBusy, setWishlistBusy] = useState(false);
    const [recommendations, setRecommendations] = useState([]);
    const [reviewSort, setReviewSort] = useState("newest");
    const [reviewRatingFilter, setReviewRatingFilter] = useState("");
    const [reviewStatus, setReviewStatus] = useState(null);
    const [reviewRatingInput, setReviewRatingInput] = useState(0);
    const [reviewComment, setReviewComment] = useState("");
    const [submittingReview, setSubmittingReview] = useState(false);
    const [reviewFormError, setReviewFormError] = useState("");
    const [editingReview, setEditingReview] = useState(false);
    const [deletingReview, setDeletingReview] = useState(false);
    useEffect(() => { setCourse(null); setError(null); getCourseBySlug(slug).then(setCourse).catch((err) => setError(apiErrorMessage(err))); }, [slug]);
    const reloadReviews = () => { if (course) listCourseReviews(course.id, { sort: reviewSort, rating: reviewRatingFilter || undefined }).then((r) => setReviews({ data: r.data || [], summary: r.summary })).catch(() => {}); };
    useEffect(reloadReviews, [course, reviewSort, reviewRatingFilter]);
    useEffect(() => { if (course && user) getMyReviewStatus(course.id).then(setReviewStatus).catch(() => {}); }, [course, user]);
    const submitReview = async (e) => {
        e.preventDefault();
        if (!reviewRatingInput) { setReviewFormError("Pick a star rating"); return; }
        setSubmittingReview(true); setReviewFormError("");
        try {
            if (editingReview) {
                await updateReview(reviewStatus.review.id, { rating: reviewRatingInput, comment: reviewComment.trim() || undefined });
                toast.success("Your review was updated");
            } else {
                await createReview(course.id, { rating: reviewRatingInput, comment: reviewComment.trim() || undefined });
                toast.success("Thanks for your review!");
            }
            setReviewRatingInput(0); setReviewComment(""); setEditingReview(false);
            reloadReviews();
            getMyReviewStatus(course.id).then(setReviewStatus).catch(() => {});
        } catch (err) {
            setReviewFormError(apiErrorMessage(err));
        } finally {
            setSubmittingReview(false);
        }
    };
    const startEditReview = () => {
        setReviewRatingInput(reviewStatus.review.rating);
        setReviewComment(reviewStatus.review.comment || "");
        setReviewFormError("");
        setEditingReview(true);
    };
    const cancelEditReview = () => {
        setEditingReview(false);
        setReviewRatingInput(0);
        setReviewComment("");
        setReviewFormError("");
    };
    const removeReview = async () => {
        if (!confirm("Delete your review? This can't be undone.")) return;
        setDeletingReview(true);
        try {
            await deleteReview(reviewStatus.review.id);
            toast.success("Review deleted");
            reloadReviews();
            getMyReviewStatus(course.id).then(setReviewStatus).catch(() => {});
        } catch (err) {
            toast.error(apiErrorMessage(err));
        } finally {
            setDeletingReview(false);
        }
    };
    useEffect(() => { if (course) getRecommendedCourses(course.id).then(setRecommendations).catch(() => {}); }, [course]);
    useEffect(() => {
        if (!course || !user) { setInWishlist(false); return; }
        wishlistApi.getWishlistStatus(course.id).then(setInWishlist).catch(() => {});
    }, [course, user]);
    useEffect(() => {
        if (!course || !user) return;
        listMyEnrollments({ limit: 100 }).then((res) => {
            const existing = (res.data || []).find((e) => e.course_id === course.id);
            setMyEnrollment(existing || null);
            setEnrollState(deriveEnrollState(existing));
        }).catch(() => {});
    }, [course, user]);
    const isPaidCourse = Number(course?.price) > 0;
    const toggleWishlist = async () => {
        if (!user) return navigate("/signin", { state: { from: `/courses/${slug}` } });
        setWishlistBusy(true);
        try {
            const wasInWishlist = inWishlist;
            const next = wasInWishlist ? await wishlistApi.removeFromWishlist(course.id) : await wishlistApi.addToWishlist(course.id);
            setInWishlist(next);
            toast.success(wasInWishlist ? "Removed from wishlist" : "Saved to wishlist ♥");
        } catch (err) {
            toast.error(apiErrorMessage(err));
        } finally {
            setWishlistBusy(false);
        }
    };
    const handleEnroll = async () => { if (!user) return navigate("/signin", { state: { from: `/courses/${slug}` } }); setEnrollState("loading"); try { const enrollment = await enrollInCourse(course.id); setMyEnrollment(enrollment); setEnrollState(deriveEnrollState(enrollment)); } catch (err) { setEnrollState("error"); setError(apiErrorMessage(err)); } };
    const openPayModal = async () => {
        if (!user) return navigate("/signin", { state: { from: `/courses/${slug}` } });
        setPayError("");
        setPayFile(null);
        setPayModalOpen(true);
        try {
            setPaySettings(await paymentsApi.getPublicPaymentSettings());
        } catch (err) {
            setPayError(apiErrorMessage(err));
        }
    };
    const submitPayment = async () => {
        if (!payFile) {
            setPayError("Choose a screenshot of your payment to upload");
            return;
        }
        setPaySubmitting(true);
        setPayError("");
        try {
            const enrollment = await paymentsApi.submitPaymentProof(course.id, payFile);
            setMyEnrollment(enrollment);
            setEnrollState(deriveEnrollState(enrollment));
            setPayModalOpen(false);
        } catch (err) {
            setPayError(apiErrorMessage(err));
        } finally {
            setPaySubmitting(false);
        }
    };
    if (error && !course) return <div className="mx-auto max-w-3xl px-5 py-16"><ErrorState message={error} /></div>;
    if (!course) return <div className="min-h-[55vh] py-16"><LoadingSpinner /></div>;
    const image = course.thumbnail_url || "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=1400&q=85";
    return <div className="bg-[#fafbf8]">
        <section className="bg-[#edf3ed]"><div className="mx-auto max-w-7xl px-5 py-6 sm:px-8 lg:px-12"><nav className="text-xs font-medium text-[#819087]"><Link to="/" className="hover:text-[#315d49]">Home</Link><span className="mx-2">/</span><Link to="/courses" className="hover:text-[#315d49]">Courses</Link><span className="mx-2">/</span><span className="text-[#4b6253]">{course.category_name || "Course"}</span></nav><div className="grid gap-8 py-8 md:grid-cols-[1fr_.82fr] md:items-center md:gap-14 md:py-12"><div><span className="rounded-full border border-[#d8e4d8] bg-white/75 px-3 py-1.5 text-[10px] font-bold uppercase tracking-[.16em] text-[#52735b]">{course.category_name || "Featured learning"}</span><h1 className="mt-5 text-4xl font-semibold leading-[1.12] tracking-[-.045em] text-[#20352c] sm:text-5xl">{course.title}</h1><p className="mt-5 max-w-2xl text-base leading-7 text-[#6e7c72]">{course.description}</p><div className="mt-6 flex flex-wrap items-center gap-3 text-xs text-[#718078]"><span className="rounded-full bg-white px-3 py-2 capitalize">{course.level || "All levels"}</span><span className="rounded-full bg-white px-3 py-2">{course.duration_text || "Learn at your pace"}</span>{reviews.summary?.count > 0 && <span className="rounded-full bg-white px-3 py-2 text-[#80642b]">★ {reviews.summary.average} <span className="text-[#7e8980]">({reviews.summary.count} reviews)</span></span>}</div><p className="mt-5 text-sm text-[#78867c]">A course by <span className="font-semibold text-[#344b3d]">{course.instructor_name || "Mentors Academia instructor"}</span></p></div><div className="relative overflow-hidden rounded-[1.65rem] bg-[#dae7dc] shadow-xl shadow-[#263f31]/10"><img src={image} alt={course.title} className="aspect-[1.52] w-full object-cover" /><div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent" /><span className="absolute bottom-4 left-4 rounded-full border border-white/60 bg-white/90 px-4 py-2 text-xs font-semibold text-[#385741]">Make time for what moves you ✳</span></div></div></div></section>
        <div className="mx-auto grid max-w-7xl gap-8 px-5 py-9 sm:px-8 md:grid-cols-[1fr_310px] md:gap-12 md:py-12 lg:px-12"><div className="space-y-7"><section className="rounded-3xl border border-[#e9ede7] bg-white p-6 sm:p-8"><p className="text-xs font-bold uppercase tracking-[.18em] text-[#71927b]">A little more about the course</p><h2 className="mt-2 text-2xl font-semibold tracking-[-.035em] text-[#26392e]">What you’ll take away</h2>{course.outcomes?.length ? <ul className="mt-5 grid gap-3 sm:grid-cols-2">{course.outcomes.map((outcome, i) => <li key={i} className="flex gap-3 rounded-2xl bg-[#f8faf7] p-4 text-sm leading-6 text-[#596b5d]"><span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-[#e5efe6] text-xs font-bold text-[#5b8261]">✓</span>{outcome}</li>)}</ul> : <p className="mt-4 text-sm leading-6 text-[#78847a]">A thoughtful, practical learning experience you can follow at your own pace.</p>}</section>
            <section className="rounded-3xl border border-[#e9ede7] bg-white p-6 sm:p-8"><div className="flex items-end justify-between gap-3"><div><p className="text-xs font-bold uppercase tracking-[.18em] text-[#71927b]">Take it one lesson at a time</p><h2 className="mt-2 text-2xl font-semibold tracking-[-.035em] text-[#26392e]">What’s inside</h2></div><span className="text-xs text-[#8a948b]">{course.curriculum?.length || 0} sections</span></div><div className="mt-5 space-y-3">{course.curriculum?.map((module, i) => <details key={module.id} className="group rounded-2xl border border-[#edf0eb] bg-[#fcfdfa]" open={i === 0}><summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-4 py-4"><span className="flex items-center gap-3"><span className="grid h-8 w-8 place-items-center rounded-lg bg-[#edf3ed] text-xs font-semibold text-[#68836a]">{String(i + 1).padStart(2, "0")}</span><span className="font-semibold text-[#3c4c40]">{module.title}</span></span><span className="text-[#8d9c8e] transition group-open:rotate-180">⌄</span></summary>{module.lessons?.length > 0 && <ul className="border-t border-[#eef1ec] px-4 py-2">{module.lessons.map((lesson) => <li key={lesson.id} className="flex items-center gap-3 border-b border-[#f2f4f0] py-3 text-sm text-[#718078] last:border-0">{lesson.is_preview && lesson.video_url ? <button type="button" onClick={() => setPreviewLesson(lesson)} className="flex flex-1 items-center gap-3 text-left hover:text-[#2e4033]"><span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-[#244438] text-xs text-white">▶</span><span className="flex-1">{lesson.title}</span><span className="shrink-0 rounded-full bg-[#edf3ed] px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-[#52735b]">Preview</span></button> : <><span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-[#f0f4ef] text-xs text-[#6e8972]">▶</span>{lesson.title}</>}</li>)}</ul>}</details>)}{(!course.curriculum || course.curriculum.length === 0) && <div className="fade-up flex flex-col items-center gap-3 rounded-2xl bg-[#f8faf7] p-6 text-center"><img src="/assets/illustrations/course-details.png" alt="" className="w-40" /><p className="text-sm text-[#7d897f]">Course lessons are being prepared. Check back soon.</p></div>}</div></section>
            {(reviewStatus?.eligible || editingReview) && <section className="rounded-3xl border border-[#e9ede7] bg-white p-6 sm:p-8"><h2 className="text-xl font-semibold tracking-tight text-[#26392e]">{editingReview ? "Edit your review" : "Write a review"}</h2><p className="mt-1 text-sm text-[#7a867c]">{editingReview ? "Update your rating or comment below." : "You completed this course - let other learners know what you thought."}</p><form onSubmit={submitReview} className="mt-4"><div className="flex gap-1">{[1,2,3,4,5].map((n) => <button key={n} type="button" onClick={() => setReviewRatingInput(n)} aria-label={`${n} star${n === 1 ? "" : "s"}`} className={`text-2xl ${n <= reviewRatingInput ? "text-[#d99a1f]" : "text-[#d6ddd7]"}`}>★</button>)}</div><textarea value={reviewComment} onChange={(e) => setReviewComment(e.target.value)} rows={3} maxLength={2000} placeholder="Share your experience (optional)" className="mt-3 w-full rounded-xl border border-[#dbe3da] px-3 py-2 text-sm outline-none focus:border-[#9ab59b]" />{reviewFormError && <p className="mt-2 text-xs font-medium text-rose-600">{reviewFormError}</p>}<div className="mt-3 flex gap-2"><button type="submit" disabled={submittingReview} className="rounded-full bg-[#244438] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#315b47] disabled:opacity-60">{submittingReview ? "Saving..." : editingReview ? "Save changes" : "Submit review"}</button>{editingReview && <button type="button" onClick={cancelEditReview} className="rounded-full border border-[#dbe3da] px-5 py-2.5 text-sm font-semibold text-[#52735b] transition hover:bg-[#f4f8f2]">Cancel</button>}</div></form></section>}
            {reviewStatus?.review && !editingReview && <section className="rounded-3xl border border-[#e9ede7] bg-[#f8faf7] p-5"><div className="flex flex-wrap items-start justify-between gap-3"><div><p className="text-sm font-semibold text-[#405543]">Your review <span className="ml-2 text-[#aa8540]">★ {reviewStatus.review.rating}</span>{reviewStatus.review.status === "pending" && <span className="ml-2 rounded-full bg-[#fbf5e5] px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-[#89703b]">Awaiting approval</span>}{reviewStatus.review.status === "rejected" && <span className="ml-2 rounded-full bg-[#fbeceb] px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-[#9a5950]">Not approved</span>}</p>{reviewStatus.review.comment && <p className="mt-1.5 text-sm text-[#718078]">{reviewStatus.review.comment}</p>}{reviewStatus.review.status === "pending" && <p className="mt-1.5 text-xs text-[#89703b]">An admin reviews new reviews before they show on this page.</p>}{reviewStatus.review.status === "rejected" && <p className="mt-1.5 text-xs text-[#9a5950]">This review wasn't approved for the course page{reviewStatus.review.rejection_reason ? `: ${reviewStatus.review.rejection_reason}` : "."}</p>}</div><div className="flex shrink-0 gap-3 text-xs font-semibold"><button type="button" onClick={startEditReview} className="text-[#52735b] hover:underline">Edit</button><button type="button" onClick={removeReview} disabled={deletingReview} className="text-rose-600 hover:underline disabled:opacity-60">{deletingReview ? "Deleting..." : "Delete"}</button></div></div></section>}
            {reviews.summary?.count > 0 && <section className="rounded-3xl border border-[#e9ede7] bg-white p-6 sm:p-8"><div className="flex flex-wrap items-center justify-between gap-3"><h2 className="text-2xl font-semibold tracking-tight text-[#26392e]">Notes from learners</h2><div className="flex flex-wrap items-center gap-2"><select value={reviewRatingFilter} onChange={(e) => setReviewRatingFilter(e.target.value)} className="rounded-full border border-[#dbe3da] bg-white px-3 py-1.5 text-xs font-medium text-[#44546b] outline-none"><option value="">All ratings</option>{[5,4,3,2,1].map((n) => <option key={n} value={n}>{n} star{n === 1 ? "" : "s"}</option>)}</select><select value={reviewSort} onChange={(e) => setReviewSort(e.target.value)} className="rounded-full border border-[#dbe3da] bg-white px-3 py-1.5 text-xs font-medium text-[#44546b] outline-none"><option value="newest">Newest</option><option value="oldest">Oldest</option><option value="highest">Highest rated</option><option value="lowest">Lowest rated</option></select></div></div><div className="mt-5 grid gap-3">{reviews.data.length === 0 ? <p className="text-sm text-[#8a948b]">No reviews match this filter.</p> : reviews.data.map((review) => <article key={review.id} className="rounded-2xl bg-[#f8faf7] p-4"><p className="text-sm font-semibold text-[#405543]">{review.student_name} <span className="ml-2 text-[#aa8540]">★ {review.rating}</span></p>{review.comment && <p className="mt-2 text-sm leading-6 text-[#718078]">{review.comment}</p>}</article>)}</div></section>}
            {recommendations.length > 0 && (
                <section className="rounded-3xl border border-[#e9ede7] bg-white p-6 sm:p-8">
                    <p className="text-xs font-bold uppercase tracking-[.18em] text-[#71927b]">You might also like</p>
                    <h2 className="mt-2 text-2xl font-semibold tracking-[-.035em] text-[#26392e]">Students also enrolled in</h2>
                    <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                        {recommendations.map((rec, i) => (
                            <CourseCard key={rec.id} course={rec} index={i} />
                        ))}
                    </div>
                </section>
            )}</div>
            <aside className="md:sticky md:top-24 md:self-start">
                <div className="rounded-3xl border border-[#e5ebe3] bg-white p-5 shadow-lg shadow-[#263f31]/[.05] sm:p-6">
                    <div className="flex items-start justify-between gap-3">
                        <p className="text-xs font-bold uppercase tracking-[.16em] text-[#73917a]">Your next step</p>
                        <button
                            onClick={toggleWishlist}
                            disabled={wishlistBusy}
                            aria-label={inWishlist ? "Remove from wishlist" : "Save for later"}
                            title={inWishlist ? "Remove from wishlist" : "Save for later"}
                            className={`shrink-0 text-xl transition hover:scale-110 disabled:opacity-60 ${inWishlist ? "text-rose-500" : "text-[#c3cdc4]"}`}
                        >
                            {inWishlist ? "♥" : "♡"}
                        </button>
                    </div>
                    <h2 className="mt-2 text-xl font-semibold tracking-tight text-[#2e4033]">Ready when you are.</h2>
                    {isPaidCourse && <p className="mt-3 text-2xl font-bold text-[#244438]">Rs. {Number(course.price).toLocaleString()}</p>}
                    <p className="mt-2 text-sm leading-6 text-[#7a867c]">Make some space for learning. You can go at a pace that works for you.</p>
                    {enrollState === "approved" ? (
                        <p className="mt-5 rounded-xl bg-[#edf6ed] p-3 text-sm font-semibold text-[#46704e]">You’re enrolled! Find it in your learning space.</p>
                    ) : enrollState === "pending" ? (
                        <p className="mt-5 rounded-xl bg-[#fbf5e5] p-3 text-sm font-semibold text-[#89703b]">Your enrollment request is waiting for approval.</p>
                    ) : enrollState === "waitlisted" ? (
                        <p className="mt-5 rounded-xl bg-[#fbf5e5] p-3 text-sm font-semibold text-[#89703b]">This course is full - you're on the waitlist. We'll let you know as soon as a seat opens up.</p>
                    ) : enrollState === "payment_pending" ? (
                        <p className="mt-5 rounded-xl bg-[#fbf5e5] p-3 text-sm font-semibold text-[#89703b]">Your payment proof is being reviewed. We’ll let you know once it’s approved.</p>
                    ) : enrollState === "payment_rejected" ? (
                        <div className="mt-5 space-y-3">
                            <p className="rounded-xl bg-[#fbeceb] p-3 text-sm font-semibold text-[#9a5950]">
                                Your payment wasn’t approved{myEnrollment?.payment_rejection_reason ? `: ${myEnrollment.payment_rejection_reason}` : "."}
                            </p>
                            <button onClick={openPayModal} className="w-full rounded-full bg-[#244438] px-5 py-3.5 text-sm font-semibold text-white transition hover:bg-[#315b47]">
                                Re-upload payment proof
                            </button>
                        </div>
                    ) : (
                        <button
                            onClick={isPaidCourse ? openPayModal : handleEnroll}
                            disabled={enrollState === "loading"}
                            className="mt-5 w-full rounded-full bg-[#244438] px-5 py-3.5 text-sm font-semibold text-white transition hover:bg-[#315b47] disabled:cursor-wait disabled:opacity-60"
                        >
                            {enrollState === "loading" ? "One moment…" : !user ? "Sign in to join ↗" : isPaidCourse ? "Pay & enroll ↗" : "Join this course ↗"}
                        </button>
                    )}
                    {enrollState === "error" && <p className="mt-3 text-xs text-[#9a5950]">{error}</p>}
                    <div className="mt-5 space-y-3 border-t border-[#edf0eb] pt-5 text-sm text-[#728078]"><p className="flex items-center gap-3"><span className="text-[#769879]">✳</span>Learn whenever it suits you</p><p className="flex items-center gap-3"><span className="text-[#769879]">✓</span>Keep track of your progress</p><p className="flex items-center gap-3"><span className="text-[#769879]">◇</span>Grow with a learning community</p></div>
                </div>
            </aside>
        </div>
        <Modal open={Boolean(previewLesson)} onClose={() => setPreviewLesson(null)} title={previewLesson?.title || "Preview"} maxWidth="max-w-2xl">
            {previewLesson && (getYoutubeEmbedUrl(previewLesson.video_url) ? (
                <div className="aspect-video overflow-hidden rounded-xl bg-black">
                    <iframe
                        src={getYoutubeEmbedUrl(previewLesson.video_url)}
                        title={previewLesson.title}
                        className="h-full w-full"
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                        allowFullScreen
                    />
                </div>
            ) : (
                <video controls className="aspect-video w-full rounded-xl bg-black" src={previewLesson.video_url} />
            ))}
        </Modal>
        <Modal open={payModalOpen} onClose={() => setPayModalOpen(false)} title="Pay & enroll" maxWidth="max-w-md">
            <p className="text-sm leading-6 text-[#718078]">
                Pay <span className="font-semibold text-[#2e4033]">Rs. {Number(course.price).toLocaleString()}</span> using the details below, then
                upload a screenshot of your payment as proof. An admin will review it shortly.
            </p>
            {paySettings?.bank_details && (
                <pre className="mt-4 whitespace-pre-wrap rounded-xl bg-[#f8faf7] p-4 text-sm leading-6 text-[#3c4c40]">{paySettings.bank_details}</pre>
            )}
            {paySettings?.qr_image_url && (
                <img src={paySettings.qr_image_url} alt="Payment QR code" className="mx-auto mt-4 h-40 w-40 rounded-xl border border-[#e9ede7] object-contain" />
            )}
            <p className="mt-5 text-sm font-semibold text-[#3c4c40]">Payment Proof</p>
            <label className="mt-2 flex cursor-pointer flex-col items-center gap-2 rounded-2xl border-2 border-dashed border-[#c7d6c6] bg-[#f8faf7] px-4 py-6 text-center transition hover:border-[#9ab59b]">
                <span className="text-2xl">📤</span>
                <span className="text-sm font-semibold text-[#3c4c40]">
                    {payFile ? payFile.name : "Upload Payment Receipt (JPG, PNG)"}
                </span>
                <span className="text-xs text-[#8a948b]">Click to choose a screenshot of your payment</span>
                <input type="file" accept="image/*" onChange={(e) => setPayFile(e.target.files?.[0] || null)} className="hidden" />
            </label>
            {payError && <p className="mt-2 text-xs font-medium text-[#9a5950]">{payError}</p>}
            <button
                onClick={submitPayment}
                disabled={paySubmitting}
                className="mt-5 w-full rounded-full bg-[#244438] px-5 py-3.5 text-sm font-semibold text-white transition hover:bg-[#315b47] disabled:cursor-wait disabled:opacity-60"
            >
                {paySubmitting ? "Submitting…" : "Submit"}
            </button>
        </Modal>
    </div>;
}
