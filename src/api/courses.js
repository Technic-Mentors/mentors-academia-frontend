import { api } from "./client.js";
import { toFormData } from "./formData.js";
import { isOffline, paginate } from "./offline.js";
import * as demoStore from "../data/demoStore.js";

/**
 * Course browsing and management falls back to an in-memory demo store when
 * the backend is unreachable, so the whole site (public pages and every
 * dashboard) can still be demoed on its own. Only triggers when there's
 * truly no response at all - a real 404/validation error from a running
 * backend is never swallowed. The demo store resets on a page reload.
 */
export const listCourses = (params) =>
    api
        .get("/courses", { params })
        .then((r) => r.data)
        .catch((err) => {
            if (!isOffline(err)) throw err;
            // Only published courses belong on the public catalogue.
            let items = demoStore.demoGetAllCourses().filter((c) => c.status === "published");
            if (params?.category) items = items.filter((c) => String(c.category_id) === String(params.category));
            if (params?.level) items = items.filter((c) => c.level === params.level);
            if (params?.search) {
                const term = params.search.toLowerCase();
                items = items.filter((c) => c.title.toLowerCase().includes(term));
            }
            return paginate(items, params);
        });

export const listMyCourses = (params) =>
    api
        .get("/courses/mine", { params })
        .then((r) => r.data)
        .catch((err) => {
            if (!isOffline(err)) throw err;
            return demoStore.demoListMyCourses(params);
        });

export const getMyCourseStats = () =>
    api
        .get("/courses/mine/stats")
        .then((r) => r.data.data)
        .catch((err) => {
            if (!isOffline(err)) throw err;
            return demoStore.demoGetInstructorCourseStats();
        });

export const listCoursesForAdmin = (params) =>
    api
        .get("/courses/admin", { params })
        .then((r) => r.data)
        .catch((err) => {
            if (!isOffline(err)) throw err;
            return demoStore.demoListCoursesForAdmin(params);
        });

export const getCourseBySlug = (slug) =>
    api
        .get(`/courses/${slug}`)
        .then((r) => r.data.data)
        .catch((err) => {
            if (!isOffline(err)) throw err;
            return demoStore.demoGetCourseBySlug(slug);
        });

export const getRecommendedCourses = (courseId) =>
    api
        .get(`/courses/${courseId}/recommendations`)
        .then((r) => r.data.data)
        .catch((err) => {
            if (!isOffline(err)) throw err;
            return demoStore.demoGetRecommendedCourses(courseId);
        });

export const getRecommendationsForMe = () =>
    api
        .get("/courses/recommendations/for-me")
        .then((r) => r.data.data)
        .catch((err) => {
            if (!isOffline(err)) throw err;
            return demoStore.demoGetRecommendationsForMe();
        });

export const createCourse = ({ thumbnail, ...fields }) =>
    api
        .post("/courses", toFormData(fields, { thumbnail }), {
            headers: { "Content-Type": "multipart/form-data" }
        })
        .then((r) => r.data.data)
        .catch((err) => {
            if (!isOffline(err)) throw err;
            return demoStore.demoCreateCourse(fields);
        });

export const updateCourse = (id, { thumbnail, ...fields }) =>
    api
        .patch(`/courses/${id}`, toFormData(fields, { thumbnail }), {
            headers: { "Content-Type": "multipart/form-data" }
        })
        .then((r) => r.data.data)
        .catch((err) => {
            if (!isOffline(err)) throw err;
            return demoStore.demoUpdateCourse(id, fields);
        });

export const submitCourseForReview = (id) =>
    api
        .post(`/courses/${id}/submit-review`)
        .then((r) => r.data.data)
        .catch((err) => {
            if (!isOffline(err)) throw err;
            return demoStore.demoSubmitCourseForReview(id);
        });

export const publishCourse = (id) =>
    api
        .patch(`/courses/${id}/publish`)
        .then((r) => r.data.data)
        .catch((err) => {
            if (!isOffline(err)) throw err;
            return demoStore.demoPublishCourse(id);
        });

export const rejectCourse = (id, reason) =>
    api
        .patch(`/courses/${id}/reject`, { reason })
        .then((r) => r.data.data)
        .catch((err) => {
            if (!isOffline(err)) throw err;
            return demoStore.demoRejectCourse(id, reason);
        });

export const archiveCourse = (id) =>
    api
        .patch(`/courses/${id}/archive`)
        .then((r) => r.data.data)
        .catch((err) => {
            if (!isOffline(err)) throw err;
            return demoStore.demoArchiveCourse(id);
        });

export const restoreCourse = (id) =>
    api
        .patch(`/courses/${id}/restore`)
        .then((r) => r.data.data)
        .catch((err) => {
            if (!isOffline(err)) throw err;
            return demoStore.demoRestoreCourse(id);
        });

// --- curriculum ---

export const createModule = (courseId, payload) =>
    api
        .post(`/courses/${courseId}/modules`, payload)
        .then((r) => r.data.data)
        .catch((err) => {
            if (!isOffline(err)) throw err;
            return demoStore.demoCreateModule(courseId, payload);
        });

export const updateModule = (id, payload) =>
    api
        .patch(`/modules/${id}`, payload)
        .then((r) => r.data.data)
        .catch((err) => {
            if (!isOffline(err)) throw err;
            return demoStore.demoUpdateModule(id, payload);
        });

export const deleteModule = (id) =>
    api
        .delete(`/modules/${id}`)
        .then((r) => r.data)
        .catch((err) => {
            if (!isOffline(err)) throw err;
            return demoStore.demoDeleteModule(id);
        });

export const createLesson = (moduleId, { video, ...fields }) =>
    api
        .post(`/modules/${moduleId}/lessons`, toFormData(fields, { video }), {
            headers: { "Content-Type": "multipart/form-data" }
        })
        .then((r) => r.data.data)
        .catch((err) => {
            if (!isOffline(err)) throw err;
            return demoStore.demoCreateLesson(moduleId, fields);
        });

export const updateLesson = (id, { video, releaseAt, ...fields }) => {
    const form = toFormData(fields, { video });
    // toFormData drops "" (it treats that as "no value"), but an explicit ""
    // here means "clear the scheduled release date" - append it directly so
    // that intent reaches the backend instead of being silently dropped.
    if (releaseAt !== undefined) form.append("releaseAt", releaseAt);
    return api
        .patch(`/lessons/${id}`, form, {
            headers: { "Content-Type": "multipart/form-data" }
        })
        .then((r) => r.data.data)
        .catch((err) => {
            if (!isOffline(err)) throw err;
            return demoStore.demoUpdateLesson(id, { ...fields, releaseAt });
        });
};

export const deleteLesson = (id) =>
    api
        .delete(`/lessons/${id}`)
        .then((r) => r.data)
        .catch((err) => {
            if (!isOffline(err)) throw err;
            return demoStore.demoDeleteLesson(id);
        });

export const toggleLessonPublish = (id) =>
    api
        .patch(`/lessons/${id}/publish`)
        .then((r) => r.data.data)
        .catch((err) => {
            if (!isOffline(err)) throw err;
            return demoStore.demoToggleLessonPublish(id);
        });
