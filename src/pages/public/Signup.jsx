import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Link } from "react-router-dom";
import { useAuth } from "../../context/AuthContext.jsx";
import { apiErrorMessage } from "../../api/client.js";
import { resendVerification } from "../../api/auth.js";
import { signupSchema } from "../../validation/auth.js";
import FormField, { inputClass } from "../../components/FormField.jsx";
import PasswordInput from "../../components/PasswordInput.jsx";
import AuthShell from "../../components/AuthShell.jsx";

export default function Signup() {
    const { signup } = useAuth();
    const [serverError, setServerError] = useState("");
    const [submittedEmail, setSubmittedEmail] = useState("");
    const [resending, setResending] = useState(false);
    const [resent, setResent] = useState(false);
    const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({ resolver: zodResolver(signupSchema) });
    const onSubmit = async (values) => { setServerError(""); try { await signup(values); setSubmittedEmail(values.email); } catch (error) { setServerError(apiErrorMessage(error)); } };
    const resend = async () => { setResending(true); try { await resendVerification(submittedEmail); setResent(true); } catch { /* always shows success wording regardless, per the backend's anti-enumeration response */ setResent(true); } finally { setResending(false); } };

    if (submittedEmail) {
        return <AuthShell eyebrow="One more step" title="Check your inbox." description="We've sent a verification link to confirm your email address.">
            <div className="rounded-2xl border border-[#dcebdc] bg-[#eff7ef] p-5 text-center">
                <p className="text-sm leading-6 text-[#4e7657]">
                    We sent a verification link to <span className="font-semibold">{submittedEmail}</span>. Click it to activate your account, then come back and sign in.
                </p>
                <p className="mt-3 text-xs text-[#6a8873]">Didn't get it? Check spam, or</p>
                <button type="button" onClick={resend} disabled={resending || resent} className="mt-2 text-sm font-semibold text-[#315d49] hover:underline disabled:opacity-60">
                    {resending ? "Resending…" : resent ? "Email resent ✓" : "Resend verification email"}
                </button>
            </div>
            <p className="mt-5 text-center text-sm text-[#7b867d]">
                Already verified? <Link to="/signin" className="font-semibold text-[#477453] hover:text-[#315d49]">Sign in</Link>
            </p>
        </AuthShell>;
    }

    return <AuthShell eyebrow="Make space for something new" title="A good place to begin." description="Join a community of curious people. Your next chapter starts with one small step."><div className="mb-5 rounded-2xl bg-[#f4f7f2] p-4"><p className="text-sm font-semibold text-[#405b45]">Create your learner account</p><p className="mt-1 text-xs leading-5 text-[#77847a]">Discover courses and learn at a pace that feels right for you.</p></div>{serverError && <div role="alert" className="mb-4 rounded-xl border border-rose-100 bg-rose-50 px-4 py-3 text-sm text-rose-700">{serverError}</div>}<form onSubmit={handleSubmit(onSubmit)}><FormField label="Full name" error={errors.name?.message}><input autoComplete="name" placeholder="Your name" className={inputClass} {...register("name")} /></FormField><FormField label="Email address" error={errors.email?.message}><input type="email" autoComplete="email" placeholder="you@example.com" className={inputClass} {...register("email")} /></FormField><FormField label="Phone (optional)" error={errors.phone?.message}><input type="tel" autoComplete="tel" placeholder="Your phone number" className={inputClass} {...register("phone")} /></FormField><div className="grid gap-x-3 sm:grid-cols-2"><FormField label="Password" error={errors.password?.message}><PasswordInput autoComplete="new-password" placeholder="At least 8 characters" {...register("password")} /></FormField><FormField label="Confirm password" error={errors.confirmPassword?.message}><PasswordInput autoComplete="new-password" placeholder="Enter it again" {...register("confirmPassword")} /></FormField></div><button type="submit" disabled={isSubmitting} className="mt-1 w-full rounded-full bg-[#244438] px-5 py-3.5 text-sm font-semibold text-white transition hover:bg-[#315b47] disabled:cursor-wait disabled:opacity-60">{isSubmitting ? "Creating your account…" : "Create account ↗"}</button><p className="mt-3 text-center text-[11px] leading-5 text-[#929a92]">By creating an account, you agree to use the platform thoughtfully.</p></form><p className="mt-4 text-center text-sm text-[#7b867d]">Already learning with us? <Link to="/signin" className="font-semibold text-[#477453] hover:text-[#315d49]">Sign in</Link></p></AuthShell>;
}
