import { api } from "./client.js";
import { isOffline } from "./offline.js";
import * as demoStore from "../data/demoStore.js";

export const signup = (payload) => api.post("/auth/signup", payload).then((r) => r.data.data);

export const signin = (payload) =>
    api
        .post("/auth/signin", payload)
        .then((r) => r.data.data)
        .catch((err) => {
            if (!isOffline(err)) throw err;
            return demoStore.demoSignin(payload.email, payload.password);
        });

export const logout = () =>
    api
        .post("/auth/logout")
        .then((r) => r.data.data)
        .catch((err) => {
            if (!isOffline(err)) throw err;
            demoStore.demoLogout();
            return { success: true };
        });

export const refresh = () =>
    api
        .post("/auth/refresh")
        .then((r) => r.data.data)
        .catch((err) => {
            if (!isOffline(err)) throw err;
            return demoStore.demoRefresh();
        });

export const verifyEmail = (token) => api.post("/auth/verify-email", { token }).then((r) => r.data);
export const resendVerification = (email) => api.post("/auth/resend-verification", { email }).then((r) => r.data);
export const forgotPassword = (email) => api.post("/auth/forgot-password", { email }).then((r) => r.data);
export const resetPassword = (payload) => api.post("/auth/reset-password", payload).then((r) => r.data);

export const changePassword = (payload) =>
    api
        .post("/auth/change-password", payload)
        .then((r) => r.data)
        .catch((err) => {
            if (!isOffline(err)) throw err;
            return { success: true, demo: true };
        });
