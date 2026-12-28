import { api } from "./client.js";
import { isOffline } from "./offline.js";
import * as demoStore from "../data/demoStore.js";

export const getPaymentSettings = () =>
    api
        .get("/payment-settings")
        .then((r) => r.data.data)
        .catch((err) => {
            if (!isOffline(err)) throw err;
            return demoStore.demoGetPaymentSettings();
        });

// Public (no auth) - a student needs to see how to pay before they've been
// granted anything, and the offline payment modal needs this too.
export const getPublicPaymentSettings = () =>
    api
        .get("/payment-settings/public")
        .then((r) => r.data.data)
        .catch((err) => {
            if (!isOffline(err)) throw err;
            return demoStore.demoGetPaymentSettings();
        });

export const updatePaymentSettings = ({ qr, ...fields }) => {
    const form = new FormData();
    if (fields.bankDetails !== undefined) form.append("bankDetails", fields.bankDetails);
    if (qr) form.append("qr", qr);
    return api
        .put("/payment-settings", form, { headers: { "Content-Type": "multipart/form-data" } })
        .then((r) => r.data.data)
        .catch((err) => {
            if (!isOffline(err)) throw err;
            return demoStore.demoUpdatePaymentSettings(fields);
        });
};

export const submitPaymentProof = (courseId, proof) => {
    const form = new FormData();
    form.append("proof", proof);
    return api
        .post(`/courses/${courseId}/payment-proof`, form, { headers: { "Content-Type": "multipart/form-data" } })
        .then((r) => r.data.data)
        .catch((err) => {
            if (!isOffline(err)) throw err;
            return demoStore.demoSubmitPaymentProof(courseId);
        });
};

export const getMyEarnings = () =>
    api
        .get("/payments/earnings/mine")
        .then((r) => r.data.data)
        .catch((err) => {
            if (!isOffline(err)) throw err;
            return demoStore.demoGetInstructorEarnings();
        });

export const listPayments = (params) =>
    api
        .get("/payments", { params })
        .then((r) => r.data)
        .catch((err) => {
            if (!isOffline(err)) throw err;
            return demoStore.demoListPayments(params);
        });

export const approvePayment = (enrollmentId) =>
    api
        .patch(`/payments/${enrollmentId}/approve`)
        .then((r) => r.data.data)
        .catch((err) => {
            if (!isOffline(err)) throw err;
            return demoStore.demoApprovePayment(enrollmentId);
        });

export const rejectPayment = (enrollmentId, reason) =>
    api
        .patch(`/payments/${enrollmentId}/reject`, { reason })
        .then((r) => r.data.data)
        .catch((err) => {
            if (!isOffline(err)) throw err;
            return demoStore.demoRejectPayment(enrollmentId, reason);
        });
