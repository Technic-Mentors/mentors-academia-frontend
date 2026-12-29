import { api } from "./client.js";
import { isOffline } from "./offline.js";
import { demoReviewsForCourse } from "../data/demoContent.js";
import * as demoStore from "../data/demoStore.js";

export const listCourseReviews = (courseId, params) =>
    api
        .get(`/courses/${courseId}/reviews`, { params })
        .then((r) => r.data)
        .catch((err) => {
            if (!isOffline(err)) throw err;
            return demoStore.demoListCourseReviews(courseId, params) || demoReviewsForCourse(courseId);
        });

export const getMyReviewStatus = (courseId) =>
    api
        .get(`/courses/${courseId}/reviews/mine`)
        .then((r) => r.data.data)
        .catch((err) => {
            if (!isOffline(err)) throw err;
            return demoStore.demoGetMyReviewStatus(courseId);
        });

export const createReview = (courseId, payload) =>
    api
        .post(`/courses/${courseId}/reviews`, payload)
        .then((r) => r.data.data)
        .catch((err) => {
            if (!isOffline(err)) throw err;
            return demoStore.demoCreateReview(courseId, payload);
        });

export const updateReview = (id, payload) =>
    api
        .patch(`/reviews/${id}`, payload)
        .then((r) => r.data.data)
        .catch((err) => {
            if (!isOffline(err)) throw err;
            return demoStore.demoUpdateReview(id, payload);
        });

export const deleteReview = (id) =>
    api
        .delete(`/reviews/${id}`)
        .then((r) => r.data)
        .catch((err) => {
            if (!isOffline(err)) throw err;
            return demoStore.demoDeleteReview(id);
        });

export const listAllReviews = (params) =>
    api
        .get("/admin/reviews", { params })
        .then((r) => r.data)
        .catch((err) => {
            if (!isOffline(err)) throw err;
            return demoStore.demoListAllReviews(params);
        });

export const approveReview = (id) =>
    api
        .patch(`/reviews/${id}/approve`)
        .then((r) => r.data.data)
        .catch((err) => {
            if (!isOffline(err)) throw err;
            return demoStore.demoSetReviewStatus(id, "approved");
        });

export const rejectReview = (id, reason) =>
    api
        .patch(`/reviews/${id}/reject`, { reason })
        .then((r) => r.data.data)
        .catch((err) => {
            if (!isOffline(err)) throw err;
            return demoStore.demoSetReviewStatus(id, "rejected", { reason });
        });
