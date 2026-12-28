import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import * as authApi from "../../api/auth.js";
import { apiErrorMessage } from "../../api/client.js";
import AuthShell from "../../components/AuthShell.jsx";

export default function VerifyEmail() {
    const [searchParams] = useSearchParams();
    const token = searchParams.get("token");
    const [status, setStatus] = useState("pending"); // pending | success | error
    const [error, setError] = useState("");

    useEffect(() => {
        if (!token) {
            setStatus("error");
            setError("This verification link is missing its token.");
            return;
        }
        authApi
            .verifyEmail(token)
            .then(() => setStatus("success"))
            .catch((err) => {
                setStatus("error");
                setError(apiErrorMessage(err));
            });
    }, [token]);

    return (
        <AuthShell eyebrow="Almost there" title="Verifying your email." description="Confirming your account so you can sign in.">
            {status === "pending" && <p className="text-center text-sm text-[#7b867d]">Verifying…</p>}
            {status === "success" && (
                <div className="rounded-2xl border border-[#dcebdc] bg-[#eff7ef] p-5 text-center">
                    <p className="text-sm font-semibold text-[#315d49]">Your email is verified ✓</p>
                    <p className="mt-1.5 text-sm leading-6 text-[#4e7657]">You can now sign in to your account.</p>
                    <Link
                        to="/signin"
                        className="mt-4 inline-block rounded-full bg-[#244438] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#315b47]"
                    >
                        Sign in →
                    </Link>
                </div>
            )}
            {status === "error" && (
                <div className="rounded-2xl border border-rose-100 bg-rose-50 p-5 text-center text-sm leading-6 text-rose-700">
                    {error}
                    <br />
                    <Link to="/signup" className="mt-2 inline-block font-semibold underline underline-offset-2">
                        Sign up again
                    </Link>{" "}
                    or ask the signup page to resend your verification email.
                </div>
            )}
        </AuthShell>
    );
}
