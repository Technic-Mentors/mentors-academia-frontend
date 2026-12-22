import { api } from "./client.js";
import { toFormData } from "./formData.js";
import { isOffline } from "./offline.js";
import * as demoStore from "../data/demoStore.js";

export const listCourseTasks = (courseId, params) =>
    api
        .get(`/courses/${courseId}/tasks`, { params })
        .then((r) => r.data)
        .catch((err) => {
            if (!isOffline(err)) throw err;
            return demoStore.demoListCourseTasks(courseId, params);
        });

export const createTask = (courseId, { attachment, ...fields }) =>
    api
        .post(`/courses/${courseId}/tasks`, toFormData(fields, { attachment }), {
            headers: { "Content-Type": "multipart/form-data" }
        })
        .then((r) => r.data.data)
        .catch((err) => {
            if (!isOffline(err)) throw err;
            return demoStore.demoCreateTask(courseId, fields);
        });

export const updateTask = (id, { attachment, ...fields }) =>
    api
        .patch(`/tasks/${id}`, toFormData(fields, { attachment }), {
            headers: { "Content-Type": "multipart/form-data" }
        })
        .then((r) => r.data.data)
        .catch((err) => {
            if (!isOffline(err)) throw err;
            return demoStore.demoUpdateTask(id, fields);
        });

export const deleteTask = (id) =>
    api
        .delete(`/tasks/${id}`)
        .then((r) => r.data)
        .catch((err) => {
            if (!isOffline(err)) throw err;
            return demoStore.demoDeleteTask(id);
        });

export const submitTask = (taskId, { attachment, ...fields }) =>
    api
        .post(`/tasks/${taskId}/submit`, toFormData(fields, { attachment }), {
            headers: { "Content-Type": "multipart/form-data" }
        })
        .then((r) => r.data.data)
        .catch((err) => {
            if (!isOffline(err)) throw err;
            return demoStore.demoSubmitTask(taskId, fields);
        });

export const listSubmissions = (taskId, params) =>
    api
        .get(`/tasks/${taskId}/submissions`, { params })
        .then((r) => r.data)
        .catch((err) => {
            if (!isOffline(err)) throw err;
            return demoStore.demoListSubmissions(taskId, params);
        });

export const gradeSubmission = (taskId, submissionId, obtainedMarks) =>
    api
        .post(`/tasks/${taskId}/submissions/${submissionId}/grade`, { obtainedMarks })
        .then((r) => r.data.data)
        .catch((err) => {
            if (!isOffline(err)) throw err;
            return demoStore.demoGradeSubmission(taskId, submissionId, obtainedMarks);
        });
