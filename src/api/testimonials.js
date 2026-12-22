import { api } from "./client.js";
import { isOffline } from "./offline.js";
import * as demoStore from "../data/demoStore.js";

export const listFeaturedTestimonials = (limit = 6) =>
    api
        .get("/testimonials/featured", { params: { limit } })
        .then((r) => r.data.data)
        .catch((err) => {
            if (!isOffline(err)) throw err;
            return demoStore.demoListFeaturedTestimonials(limit);
        });

export const submitTestimonial = (payload) =>
    api
        .post("/testimonials", payload)
        .then((r) => r.data.data)
        .catch((err) => {
            if (!isOffline(err)) throw err;
            return demoStore.demoSubmitTestimonial(payload);
        });

export const getMyTestimonial = () =>
    api
        .get("/testimonials/mine")
        .then((r) => r.data.data)
        .catch((err) => {
            if (!isOffline(err)) throw err;
            return demoStore.demoGetMyTestimonial();
        });

export const listTestimonials = (params) =>
    api
        .get("/testimonials", { params })
        .then((r) => r.data)
        .catch((err) => {
            if (!isOffline(err)) throw err;
            return demoStore.demoListTestimonials(params);
        });

export const approveTestimonial = (id) =>
    api
        .patch(`/testimonials/${id}/approve`)
        .then((r) => r.data.data)
        .catch((err) => {
            if (!isOffline(err)) throw err;
            return demoStore.demoApproveTestimonial(id);
        });

export const rejectTestimonial = (id, reason) =>
    api
        .patch(`/testimonials/${id}/reject`, { reason })
        .then((r) => r.data.data)
        .catch((err) => {
            if (!isOffline(err)) throw err;
            return demoStore.demoRejectTestimonial(id, reason);
        });
