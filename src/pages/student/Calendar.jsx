import { useEffect, useMemo, useState } from "react";
import * as calendarApi from "../../api/calendar.js";
import * as tasksApi from "../../api/tasks.js";
import { apiErrorMessage } from "../../api/client.js";
import { LoadingSpinner, ErrorState, EmptyState } from "../../components/Feedback.jsx";
import PageHeader from "../../components/PageHeader.jsx";
import MiniCalendar from "../../components/MiniCalendar.jsx";
import Modal from "../../components/Modal.jsx";
import TaskCard from "../../components/TaskCard.jsx";
import Icon from "../../components/Icon.jsx";

function toDateKey(dateString) {
    return new Date(dateString).toISOString().slice(0, 10);
}

export default function Calendar() {
    const [deadlines, setDeadlines] = useState(null);
    const [error, setError] = useState("");
    const [selectedDate, setSelectedDate] = useState(null);
    const [activeItem, setActiveItem] = useState(null);
    const [taskDetail, setTaskDetail] = useState(null);
    const [detailError, setDetailError] = useState("");

    const loadDeadlines = () => {
        calendarApi.getMyDeadlines().then(setDeadlines).catch((err) => setError(apiErrorMessage(err)));
    };

    useEffect(loadDeadlines, []);

    const markedDates = useMemo(() => new Set((deadlines || []).map((d) => toDateKey(d.due_date))), [deadlines]);

    const openTask = (item) => {
        setActiveItem(item);
        setTaskDetail(null);
        setDetailError("");
        Promise.all([
            tasksApi.listCourseTasks(item.course_id, { limit: 100 }),
            tasksApi.listSubmissions(item.task_id, { limit: 1 }).catch(() => ({ data: [] }))
        ])
            .then(([tasksRes, subRes]) => {
                const task = tasksRes.data.find((t) => t.id === item.task_id);
                if (!task) {
                    setDetailError("This task couldn't be found - it may have been removed.");
                    return;
                }
                setTaskDetail({ ...task, mySubmission: subRes.data[0] || null });
            })
            .catch((err) => setDetailError(apiErrorMessage(err)));
    };

    const closeTask = () => {
        setActiveItem(null);
        setTaskDetail(null);
        setDetailError("");
    };

    const onSubmitted = () => {
        loadDeadlines();
        openTask(activeItem);
    };

    if (error) return <ErrorState message={error} />;
    if (!deadlines) return <LoadingSpinner />;

    const overdueCount = deadlines.filter((d) => d.overdue).length;
    const visible = selectedDate ? deadlines.filter((d) => toDateKey(d.due_date) === selectedDate) : deadlines;
    const overdue = visible.filter((d) => d.overdue);
    const upcoming = visible.filter((d) => !d.overdue && !d.submitted);
    const done = visible.filter((d) => d.submitted);

    return (
        <div className="mx-auto max-w-5xl">
            <PageHeader title="Calendar & Deadlines" subtitle="Every upcoming task across your enrolled courses, in one place." />

            <div className="fade-up relative mb-6 grid items-center gap-6 overflow-hidden rounded-3xl border border-[#e7ece5] bg-gradient-to-br from-[#eef6ef] to-[#dff0e1] p-6 sm:p-8 md:grid-cols-[auto_1fr_auto]">
                <img src="/assets/illustrations/my-courses.png" alt="" className="mx-auto h-36 w-36 shrink-0 sm:h-40 sm:w-40" />
                <div className="min-w-0 text-center md:text-left">
                    <h2 className="text-xl font-bold text-[#1f2e22] sm:text-2xl">
                        Stay <span className="text-[#355f40]">On Track</span>
                    </h2>
                    <p className="mt-2 max-w-md text-sm text-[#52664f] sm:text-base">
                        Overdue, upcoming and submitted tasks across every course you're enrolled in - tap a date to filter.
                    </p>
                </div>
                <div className="mx-auto shrink-0 rounded-2xl bg-white/90 px-6 py-4 text-center shadow-sm md:mx-0">
                    <span className="mx-auto grid h-10 w-10 place-items-center rounded-full bg-[#eaf2e8] text-[#355f40]"><Icon name="clock" className="h-5 w-5" /></span>
                    <p className="mt-2 text-2xl font-bold text-[#1f2e22]">{overdueCount}</p>
                    <p className="text-xs font-medium text-[#6b7a6d]">Overdue</p>
                </div>
            </div>

            <div className="grid gap-6 lg:grid-cols-[280px_1fr]">
                <div>
                    <MiniCalendar markedDates={markedDates} selectedDate={selectedDate} onSelectDate={(d) => setSelectedDate((cur) => (cur === d ? null : d))} />
                    {selectedDate && (
                        <button onClick={() => setSelectedDate(null)} className="mt-2 text-xs font-semibold text-[#52765b] hover:underline">
                            Clear date filter
                        </button>
                    )}
                </div>

                <div>
                    {visible.length === 0 ? (
                        <EmptyState title="Nothing due" subtitle={selectedDate ? "No deadlines on this day." : "You're all caught up - no task deadlines across your courses."} />
                    ) : (
                        <div className="space-y-6">
                            {overdue.length > 0 && (
                                <DeadlineGroup title="Overdue" tone="danger" items={overdue} onSelect={openTask} />
                            )}
                            {upcoming.length > 0 && (
                                <DeadlineGroup title="Upcoming" tone="warning" items={upcoming} onSelect={openTask} />
                            )}
                            {done.length > 0 && (
                                <DeadlineGroup title="Submitted" tone="success" items={done} onSelect={openTask} />
                            )}
                        </div>
                    )}
                </div>
            </div>

            <Modal open={Boolean(activeItem)} onClose={closeTask} title="Task details">
                {detailError ? (
                    <ErrorState message={detailError} />
                ) : !taskDetail ? (
                    <LoadingSpinner />
                ) : (
                    <TaskCard task={taskDetail} onSubmitted={onSubmitted} />
                )}
            </Modal>
        </div>
    );
}

const TONE_STYLES = {
    danger: { bg: "bg-rose-50", text: "text-rose-700", icon: "clock" },
    warning: { bg: "bg-[#fbf5e5]", text: "text-[#89703b]", icon: "clock" },
    success: { bg: "bg-[#eaf2e8]", text: "text-[#355f40]", icon: "checkCircle" }
};

function DeadlineGroup({ title, tone, items, onSelect }) {
    const styles = TONE_STYLES[tone];
    return (
        <div>
            <h3 className="mb-2 flex items-center gap-1.5 text-sm font-bold uppercase tracking-wide text-[#8a948b]">
                <Icon name={styles.icon} className="h-3.5 w-3.5" />
                {title} ({items.length})
            </h3>
            <ul className="space-y-2">
                {items.map((item) => (
                    <li key={item.task_id}>
                        <button
                            type="button"
                            onClick={() => onSelect(item)}
                            className={`flex w-full items-center justify-between gap-3 rounded-xl p-3 text-left transition hover:-translate-y-0.5 hover:shadow-sm ${styles.bg}`}
                        >
                            <div className="min-w-0">
                                <p className={`truncate text-sm font-semibold ${styles.text}`}>{item.title}</p>
                                <p className="truncate text-xs text-[#8a948b]">{item.course_title}</p>
                            </div>
                            <div className="shrink-0 text-right">
                                <p className="text-xs font-semibold text-[#44546b]">{new Date(item.due_date).toLocaleDateString(undefined, { day: "2-digit", month: "short" })}</p>
                                <span className="text-xs text-[#52765b]">View details →</span>
                            </div>
                        </button>
                    </li>
                ))}
            </ul>
        </div>
    );
}
