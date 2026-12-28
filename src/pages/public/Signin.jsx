import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useNavigate, Link, useLocation } from "react-router-dom";
import { useAuth } from "../../context/AuthContext.jsx";
import { apiErrorMessage } from "../../api/client.js";
import { resendVerification } from "../../api/auth.js";
import { signinSchema } from "../../validation/auth.js";
import FormField, { inputClass } from "../../components/FormField.jsx";
import PasswordInput from "../../components/PasswordInput.jsx";
import AuthShell from "../../components/AuthShell.jsx";

export default function Signin() {
    const { signin } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();
    const [serverError, setServerError] = useState("");
    const [unverifiedEmail, setUnverifiedEmail] = useState("");
    const [resending, setResending] = useState(false);
    const [resent, setResent] = useState(false);
    const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({ resolver: zodResolver(signinSchema) });
    const onSubmit = async (values) => {
        setServerError(""); setUnverifiedEmail(""); setResent(false);
        try {
            const user = await signin(values);
            const path = user.role === "instructor" ? "/instructor" : ["admin", "super_admin"].includes(user.role) ? "/admin" : "/student";
            navigate(location.state?.from || path);
        } catch (error) {
            const message = apiErrorMessage(error);
            setServerError(message);
            if (message.toLowerCase().includes("verify your email")) setUnverifiedEmail(values.email);
        }
    };
    const resend = async () => { setResending(true); try { await resendVerification(unverifiedEmail); } catch { /* always shows success wording regardless, per the backend's anti-enumeration response */ } setResent(true); setResending(false); };
    return <AuthShell eyebrow="Welcome back" title="A little more room to grow." description="Sign in to pick up where you left off and keep your learning moving.">
        <div className="mb-5 flex items-center gap-3 rounded-2xl bg-[#f4f7f2] p-3.5"><span className="grid h-9 w-9 place-items-center rounded-xl bg-[#e5eee4] text-lg text-[#588064]">✦</span><p className="text-xs leading-5 text-[#637567]">Your next small step can make a big difference.</p></div>
        {location.state?.notice && <div role="status" className="mb-4 rounded-xl border border-[#dcebdc] bg-[#eff7ef] px-4 py-3 text-sm text-[#4e7657]">{location.state.notice}</div>}
        {serverError && <div role="alert" className="mb-4 rounded-xl border border-rose-100 bg-rose-50 px-4 py-3 text-sm text-rose-700">{serverError}{unverifiedEmail && <><br /><button type="button" onClick={resend} disabled={resending || resent} className="mt-1.5 font-semibold underline underline-offset-2 disabled:opacity-60">{resending ? "Resending…" : resent ? "Email resent ✓" : "Resend verification email"}</button></>}</div>}
        <form onSubmit={handleSubmit(onSubmit)}><FormField label="Email address" error={errors.email?.message}><input type="email" autoComplete="email" placeholder="you@example.com" className={inputClass} {...register("email")} /></FormField><FormField label="Password" error={errors.password?.message}><PasswordInput autoComplete="current-password" placeholder="Enter your password" {...register("password")} /></FormField><div className="-mt-1 mb-5 text-right"><Link to="/forgot-password" className="text-xs font-semibold text-[#52765b] hover:text-[#315d49]">Forgot password?</Link></div><button type="submit" disabled={isSubmitting} className="w-full rounded-full bg-[#244438] px-5 py-3.5 text-sm font-semibold text-white transition hover:bg-[#315b47] disabled:cursor-wait disabled:opacity-60">{isSubmitting ? "Signing you in…" : "Sign in ↗"}</button></form>
        <p className="mt-5 text-center text-sm text-[#7b867d]">New around here? <Link to="/signup" className="font-semibold text-[#477453] hover:text-[#315d49]">Create an account</Link></p>
    </AuthShell>;
}
