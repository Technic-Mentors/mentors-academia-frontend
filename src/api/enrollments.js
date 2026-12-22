import { api } from "./client.js";
import { isOffline } from "./offline.js";
import * as demoStore from "../data/demoStore.js";

export const enrollInCourse = (courseId) =>
    api
        .post(`/courses/${courseId}/enroll`)
        .then((r) => r.data.data)
        .catch((err) => {
            if (!isOffline(err)) throw err;
            return demoStore.demoEnrollInCourse(courseId);
        });

export const listMyEnrollments = (params) =>
    api
        .get("/enrollments/me", { params })
        .then((r) => r.data)
        .catch((err) => {
            if (!isOffline(err)) throw err;
            return demoStore.demoListMyEnrollments(params);
        });

export const listCourseEnrollments = (courseId, params) =>
    api
        .get(`/courses/${courseId}/enrollments`, { params })
        .then((r) => r.data)
        .catch((err) => {
            if (!isOffline(err)) throw err;
            return demoStore.demoListCourseEnrollments(courseId, params);
        });

export const approveEnrollment = (id) =>
    api
        .patch(`/enrollments/${id}/approve`)
        .then((r) => r.data.data)
        .catch((err) => {
            if (!isOffline(err)) throw err;
            return demoStore.demoApproveEnrollment(id);
        });

export const rejectEnrollment = (id, reason) =>
    api
        .patch(`/enrollments/${id}/reject`, { reason })
        .then((r) => r.data.data)
        .catch((err) => {
            if (!isOffline(err)) throw err;
            return demoStore.demoRejectEnrollment(id, reason);
        });

export const cancelEnrollment = (id) => api.patch(`/enrollments/${id}/cancel`).then((r) => r.data.data);

export const completeLesson = (lessonId) =>
    api
        .post(`/lessons/${lessonId}/complete`)
        .then((r) => r.data.data)
        .catch((err) => {
            if (!isOffline(err)) throw err;
            return demoStore.demoCompleteLesson(lessonId);
        });

export const getEnrollmentProgress = (enrollmentId) =>
    api
        .get(`/enrollments/${enrollmentId}/progress`)
        .then((r) => r.data.data)
        .catch((err) => {
            if (!isOffline(err)) throw err;
            return demoStore.demoGetEnrollmentProgress(enrollmentId);
        });

// A heartbeat the course player pings roughly once a minute while open, to
// credit study time toward the course's duration requirement (if it has
// one) - see checkAndMaybeIssueCertificate on the backend.
export const trackTime = (enrollmentId) =>
    api
        .post(`/enrollments/${enrollmentId}/track-time`)
        .then((r) => r.data.data)
        .catch((err) => {
            if (!isOffline(err)) throw err;
            return demoStore.demoTrackTime(enrollmentId);
        });
