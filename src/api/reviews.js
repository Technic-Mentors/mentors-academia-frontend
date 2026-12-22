import { api } from "./client.js";
import { isOffline } from "./offline.js";
import { demoReviewsForCourse } from "../data/demoContent.js";

export const listCourseReviews = (courseId, params) =>
    api
        .get(`/courses/${courseId}/reviews`, { params })
        .then((r) => r.data)
        .catch((err) => {
            if (!isOffline(err)) throw err;
            return demoReviewsForCourse(courseId);
        });

export const createReview = (courseId, payload) =>
    api.post(`/courses/${courseId}/reviews`, payload).then((r) => r.data.data);
