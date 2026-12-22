import { api } from "./client.js";
import { isOffline } from "./offline.js";
import * as demoStore from "../data/demoStore.js";

export const generateCertificates = (courseId) =>
    api
        .post(`/courses/${courseId}/certificates/generate`)
        .then((r) => r.data)
        .catch((err) => {
            if (!isOffline(err)) throw err;
            return demoStore.demoGenerateCertificates(courseId);
        });

export const listMyCertificates = (params) =>
    api
        .get("/certificates/me", { params })
        .then((r) => r.data)
        .catch((err) => {
            if (!isOffline(err)) throw err;
            return demoStore.demoListMyCertificates(params);
        });

export const listAllCertificates = (params) =>
    api
        .get("/certificates", { params })
        .then((r) => r.data)
        .catch((err) => {
            if (!isOffline(err)) throw err;
            return demoStore.demoListAllCertificates(params);
        });

// A sample, unsaved certificate for a course the student is enrolled in but
// hasn't finished yet - same real PDF design, with their own name - returned
// as a local blob URL so the caller can show it in a preview modal before
// (optionally) downloading it. Nothing is written to disk on the server.
export const previewCertificate = (courseId) =>
    api
        .get(`/courses/${courseId}/certificate-preview`, { responseType: "blob" })
        .then((r) => ({
            url: URL.createObjectURL(new Blob([r.data], { type: "application/pdf" })),
            filename: `certificate-preview-${courseId}.pdf`
        }))
        .catch((err) => {
            if (!isOffline(err)) throw err;
            // Offline: no PDF to render, but the caller can still draw the
            // same design in HTML from the data it already has.
            return { url: null, filename: `certificate-preview-${courseId}.pdf` };
        });

export const getCertificateSettings = () =>
    api
        .get("/certificate-settings")
        .then((r) => r.data.data)
        .catch((err) => {
            if (!isOffline(err)) throw err;
            return demoStore.demoGetCertificateSettings();
        });

// Public (no auth) - the signer details printed on every certificate, needed
// by the HTML/static certificate preview for any viewer, not just admins.
export const getPublicCertificateSettings = () =>
    api
        .get("/certificate-settings/public")
        .then((r) => r.data.data)
        .catch((err) => {
            if (!isOffline(err)) throw err;
            return demoStore.demoGetCertificateSettings();
        });

export const updateCertificateSettings = ({ signature, ...fields }) => {
    const form = new FormData();
    if (fields.signerName !== undefined) form.append("signerName", fields.signerName);
    if (fields.signerTitle !== undefined) form.append("signerTitle", fields.signerTitle);
    if (signature) form.append("signature", signature);
    return api
        .put("/certificate-settings", form, { headers: { "Content-Type": "multipart/form-data" } })
        .then((r) => r.data.data)
        .catch((err) => {
            if (!isOffline(err)) throw err;
            return demoStore.demoUpdateCertificateSettings(fields);
        });
};

// Lets an admin see exactly how the certificate will render with whatever
// they've currently saved, using placeholder names - same blob-URL pattern
// as previewCertificate above.
export const previewCertificateTemplate = () =>
    api
        .get("/certificate-settings/preview", { responseType: "blob" })
        .then((r) => ({
            url: URL.createObjectURL(new Blob([r.data], { type: "application/pdf" })),
            filename: "certificate-template-preview.pdf"
        }))
        .catch((err) => {
            if (!isOffline(err)) throw err;
            // Offline: the caller falls back to the HTML certificate design.
            return { url: null, filename: "certificate-template-preview.pdf" };
        });

export const verifyCertificate = (number) =>
    api
        .get(`/certificates/verify/${number}`)
        .then((r) => r.data.data)
        .catch((err) => {
            if (!isOffline(err)) throw err;
            return demoStore.demoVerifyCertificate(number);
        });
