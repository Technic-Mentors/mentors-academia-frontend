import { api } from "./client.js";
import { isOffline } from "./offline.js";
import * as demoStore from "../data/demoStore.js";

export const getStudentPerformance = (courseId) =>
    api
        .get(`/instructor/courses/${courseId}/performance`)
        .then((r) => r.data.data)
        .catch((err) => {
            if (!isOffline(err)) throw err;
            return demoStore.demoGetStudentPerformance(courseId);
        });

export const getCourseEngagement = (courseId) =>
    api
        .get(`/instructor/courses/${courseId}/engagement`)
        .then((r) => r.data.data)
        .catch((err) => {
            if (!isOffline(err)) throw err;
            return demoStore.demoGetCourseEngagement(courseId);
        });
