import { useEffect, useState, useCallback } from "react";
import { useParams } from "react-router-dom";
import { getEnrollmentProgress, completeLesson } from "../../api/enrollments.js";
import { LoadingSpinner, ErrorState } from "../../components/Feedback.jsx";
import { apiErrorMessage } from "../../api/client.js";

export default function CoursePlayer() {
    const { enrollmentId } = useParams();
    const [progress, setProgress] = useState(null);
    const [error, setError] = useState(null);

    const load = useCallback(() => {
        getEnrollmentProgress(enrollmentId)
            .then(setProgress)
            .catch((err) => setError(apiErrorMessage(err)));
    }, [enrollmentId]);

    useEffect(() => {
        load();
    }, [load]);

    const markComplete = async (lessonId) => {
        try {
            await completeLesson(lessonId);
            load();
        } catch (err) {
            alert(apiErrorMessage(err));
        }
    };

    if (error) return <ErrorState message={error} />;
    if (!progress) return <LoadingSpinner />;

    const byModule = groupByModule(progress.lessons);

    return (
        <div className="max-w-3xl">
            <div className="mb-6">
                <div className="flex justify-between text-sm mb-1">
                    <span>Course progress</span>
                    <span>{progress.percentComplete}%</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                    <div className="bg-primary h-2 rounded-full" style={{ width: `${progress.percentComplete}%` }} />
                </div>
            </div>

            <div className="space-y-4">
                {Object.entries(byModule).map(([moduleId, lessons]) => (
                    <div key={moduleId} className="border rounded-md bg-white p-4">
                        <ul className="space-y-2">
                            {lessons.map((lesson) => (
                                <li key={lesson.lesson_id} className="flex items-center justify-between text-sm">
                                    <span className={lesson.status === "completed" ? "line-through text-gray-400" : ""}>
                                        {lesson.title}
                                    </span>
                                    {lesson.status !== "completed" && (
                                        <button
                                            onClick={() => markComplete(lesson.lesson_id)}
                                            className="text-primary text-xs font-medium"
                                        >
                                            Mark complete
                                        </button>
                                    )}
                                </li>
                            ))}
                        </ul>
                    </div>
                ))}
            </div>
        </div>
    );
}

function groupByModule(lessons) {
    return lessons.reduce((acc, lesson) => {
        (acc[lesson.module_id] = acc[lesson.module_id] || []).push(lesson);
        return acc;
    }, {});
}
