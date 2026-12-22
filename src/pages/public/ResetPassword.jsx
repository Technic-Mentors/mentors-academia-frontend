import { useState } from "react";
import { Link, useSearchParams, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as authApi from "../../api/auth.js";
import { apiErrorMessage } from "../../api/client.js";
import { resetPasswordSchema } from "../../validation/auth.js";
import FormField, { inputClass } from "../../components/FormField.jsx";
import PasswordInput from "../../components/PasswordInput.jsx";
import AuthShell from "../../components/AuthShell.jsx";

export default function ResetPassword() {
    const [searchParams] = useSearchParams(); const token = searchParams.get("token"); const navigate = useNavigate(); const [serverError, setServerError] = useState("");
    const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({ resolver: zodResolver(resetPasswordSchema) });
    const onSubmit = async ({ password }) => { setServerError(""); try { await authApi.resetPassword({ token, password }); navigate("/signin"); } catch (error) { setServerError(apiErrorMessage(error)); } };
    return <AuthShell eyebrow="A new beginning" title="Choose a fresh password." description="Set a new password and get back to the things you’re learning.">{!token ? <div role="alert" className="rounded-2xl border border-rose-100 bg-rose-50 p-5 text-sm leading-6 text-rose-700">This reset link is missing its token. <Link to="/forgot-password" className="font-semibold underline underline-offset-2">Request another link</Link>.</div> : <>{serverError && <div role="alert" className="mb-4 rounded-xl border border-rose-100 bg-rose-50 px-4 py-3 text-sm text-rose-700">{serverError}</div>}<form onSubmit={handleSubmit(onSubmit)}><FormField label="New password" error={errors.password?.message}><PasswordInput autoComplete="new-password" placeholder="At least 8 characters" {...register("password")} /></FormField><button type="submit" disabled={isSubmitting} className="w-full rounded-full bg-[#244438] px-5 py-3.5 text-sm font-semibold text-white transition hover:bg-[#315b47] disabled:opacity-60">{isSubmitting ? "Saving your password…" : "Save new password ↗"}</button></form></>}</AuthShell>;
}
