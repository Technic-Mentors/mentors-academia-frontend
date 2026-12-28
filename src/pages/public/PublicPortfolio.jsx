import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import * as portfolioApi from "../../api/portfolio.js";
import { LoadingSpinner, EmptyState } from "../../components/Feedback.jsx";

export default function PublicPortfolio() {
    const { studentId } = useParams();
    const [items, setItems] = useState(null);
    const [error, setError] = useState("");

    useEffect(() => {
        portfolioApi
            .getPublicPortfolio(studentId)
            .then(setItems)
            .catch(() => setError("Couldn't load this portfolio right now."));
    }, [studentId]);

    return (
        <div className="mx-auto max-w-4xl px-5 py-16 sm:px-8">
            <h1 className="text-2xl font-bold text-[#26392e]">Learning Portfolio</h1>
            <p className="mt-1 text-sm text-[#7a867c]">Projects and assignments shared by this student.</p>

            {error && <p className="mt-6 text-sm text-rose-600">{error}</p>}
            {!items && !error && <LoadingSpinner />}

            {items && items.length === 0 && (
                <div className="mt-8">
                    <EmptyState title="Nothing shared yet" subtitle="This student hasn't made any portfolio items public." />
                </div>
            )}

            {items && items.length > 0 && (
                <div className="mt-8 grid gap-4 sm:grid-cols-2">
                    {items.map((item, i) => (
                        <div key={i} className="rounded-2xl border border-[#e9ede7] bg-white p-5">
                            <p className="font-semibold text-[#344638]">{item.task_title}</p>
                            <p className="text-xs text-[#8a948b]">{item.course_title}</p>
                            {item.submission_description && <p className="mt-2 text-sm text-[#62706b]">{item.submission_description}</p>}
                            {item.note && <p className="mt-2 rounded-xl bg-[#f8faf7] p-3 text-sm italic text-[#52765b]">"{item.note}"</p>}
                            {item.attachment_url && (
                                <a href={item.attachment_url} target="_blank" rel="noreferrer" className="mt-2 inline-block text-xs font-semibold text-[#52765b] hover:underline">
                                    View attachment
                                </a>
                            )}
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
