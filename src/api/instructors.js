import { api } from "./client.js";
import { toFormData } from "./formData.js";
import { isOffline } from "./offline.js";
import { DEMO_INSTRUCTORS } from "../data/demoContent.js";
import * as demoStore from "../data/demoStore.js";

export const listFeaturedInstructors = (limit = 8) =>
    api
        .get("/instructors/featured", { params: { limit } })
        .then((r) => r.data.data)
        .catch((err) => {
            if (!isOffline(err)) throw err;
            return DEMO_INSTRUCTORS.slice(0, limit);
        });

export const applyAsInstructor = ({ resume, ...fields }) =>
    api
        .post("/instructors/apply", toFormData(fields, { resume }), {
            headers: { "Content-Type": "multipart/form-data" }
        })
        .then((r) => r.data.data)
        .catch((err) => {
            if (!isOffline(err)) throw err;
            return demoStore.demoApplyAsInstructor(fields);
        });

export const listApplications = (params) =>
    api
        .get("/instructors", { params })
        .then((r) => r.data)
        .catch((err) => {
            if (!isOffline(err)) throw err;
            return demoStore.demoListApplications(params);
        });

export const approveApplication = (id) =>
    api
        .patch(`/instructors/${id}/approve`)
        .then((r) => r.data.data)
        .catch((err) => {
            if (!isOffline(err)) throw err;
            return demoStore.demoApproveApplication(id);
        });

export const rejectApplication = (id, reason) =>
    api
        .patch(`/instructors/${id}/reject`, { reason })
        .then((r) => r.data.data)
        .catch((err) => {
            if (!isOffline(err)) throw err;
            return demoStore.demoRejectApplication(id, reason);
        });
