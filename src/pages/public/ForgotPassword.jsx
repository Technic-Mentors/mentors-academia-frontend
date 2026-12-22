import { useState } from "react";
import { Link } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as authApi from "../../api/auth.js";
import { apiErrorMessage } from "../../api/client.js";
import { forgotPasswordSchema } from "../../validation/auth.js";
import FormField, { inputClass } from "../../components/FormField.jsx";
import AuthShell from "../../components/AuthShell.jsx";

export default function ForgotPassword() {
    const [message, setMessage] = useState(""); const [serverError, setServerError] = useState("");
    const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({ resolver: zodResolver(forgotPasswordSchema) });
    const onSubmit = async ({ email }) => { setServerError(""); try { const res = await authApi.forgotPassword(email); setMessage(res.message); } catch (error) { setServerError(apiErrorMessage(error)); } };
    return <AuthShell eyebrow="A fresh start" title="Let’s get you back in." description="Enter your email and we’ll help you find your way back to learning.">{message ? <div className="rounded-2xl bg-[#edf6ed] p-5"><span className="text-2xl text-[#598066]">✳</span><p className="mt-3 text-sm leading-6 text-[#4e6a52]">{message}</p><Link to="/signin" className="mt-5 inline-flex rounded-full bg-[#244438] px-5 py-3 text-sm font-semibold text-white">Back to sign in ↗</Link></div> : <><div className="mb-5 rounded-2xl bg-[#f4f7f2] p-4 text-sm leading-6 text-[#718078]">A reset link will be sent to the email address connected to your account.</div>{serverError && <div role="alert" className="mb-4 rounded-xl border border-rose-100 bg-rose-50 px-4 py-3 text-sm text-rose-700">{serverError}</div>}<form onSubmit={handleSubmit(onSubmit)}><FormField label="Email address" error={errors.email?.message}><input type="email" autoComplete="email" placeholder="you@example.com" className={inputClass} {...register("email")} /></FormField><button type="submit" disabled={isSubmitting} className="w-full rounded-full bg-[#244438] px-5 py-3.5 text-sm font-semibold text-white transition hover:bg-[#315b47] disabled:opacity-60">{isSubmitting ? "Sending your link…" : "Send reset link ↗"}</button></form><p className="mt-5 text-center text-sm text-[#7b867d]">Remembered your password? <Link to="/signin" className="font-semibold text-[#477453]">Sign in</Link></p></>}</AuthShell>;
}
