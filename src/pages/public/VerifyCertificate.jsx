import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { verifyCertificate } from "../../api/certificates.js";
import { LoadingSpinner } from "../../components/Feedback.jsx";

export default function VerifyCertificate() {
    const { number } = useParams();
    const [result, setResult] = useState(null);
    const [error, setError] = useState("");

    useEffect(() => {
        verifyCertificate(number)
            .then(setResult)
            .catch(() => setError("Couldn't check this certificate right now. Please try again shortly."));
    }, [number]);

    return (
        <div className="mx-auto max-w-lg px-5 py-16 sm:px-8">
            <div className="rounded-3xl border border-[#e9ede7] bg-white p-8 text-center shadow-sm">
                {!result && !error && <LoadingSpinner />}

                {error && <p className="text-sm text-[#9a5950]">{error}</p>}

                {result && !result.valid && (
                    <>
                        <span className="text-4xl">⚠</span>
                        <h1 className="mt-4 text-xl font-semibold text-[#26392e]">Certificate not found</h1>
                        <p className="mt-2 text-sm text-[#7a867c]">
                            We couldn't find a certificate with number <strong>{number}</strong>. Double-check the
                            number and try again.
                        </p>
                    </>
                )}

                {result?.valid && (
                    <>
                        <span className="grid h-14 w-14 mx-auto place-items-center rounded-full bg-[#eaf2e8] text-2xl text-[#355f40]">✓</span>
                        <h1 className="mt-4 text-xl font-semibold text-[#26392e]">Certificate verified</h1>
                        <p className="mt-2 text-sm text-[#7a867c]">This is a genuine Mentors Academia certificate.</p>
                        <div className="mt-6 space-y-2 rounded-2xl bg-[#f8faf7] p-5 text-left text-sm">
                            <p>
                                <span className="text-[#8a948b]">Awarded to</span>
                                <br />
                                <span className="font-semibold text-[#26392e]">{result.studentName}</span>
                            </p>
                            <p>
                                <span className="text-[#8a948b]">For completing</span>
                                <br />
                                <span className="font-semibold text-[#26392e]">{result.courseTitle}</span>
                            </p>
                            <p>
                                <span className="text-[#8a948b]">Issued</span>
                                <br />
                                <span className="font-semibold text-[#26392e]">{new Date(result.issuedAt).toLocaleDateString()}</span>
                            </p>
                            <p>
                                <span className="text-[#8a948b]">Certificate No.</span>
                                <br />
                                <span className="font-semibold text-[#26392e]">{result.certificateNumber}</span>
                            </p>
                        </div>
                    </>
                )}

                <Link to="/" className="mt-7 inline-block text-sm font-semibold text-[#42725c] hover:text-[#1e3932]">
                    ← Back to Mentors Academia
                </Link>
            </div>
        </div>
    );
}
