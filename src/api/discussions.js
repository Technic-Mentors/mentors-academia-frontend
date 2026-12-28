import { api } from "./client.js";
import { isOffline } from "./offline.js";
import * as demoStore from "../data/demoStore.js";

export const listQuestions = (lessonId, params) =>
    api
        .get(`/lessons/${lessonId}/questions`, { params })
        .then((r) => r.data)
        .catch((err) => {
            if (!isOffline(err)) throw err;
            return demoStore.demoListQuestions(lessonId, params);
        });

export const listAllQuestions = (params) =>
    api
        .get("/admin/discussions/questions", { params })
        .then((r) => r.data)
        .catch((err) => {
            if (!isOffline(err)) throw err;
            return demoStore.demoListAllQuestions(params);
        });

export const createQuestion = (lessonId, body) =>
    api
        .post(`/lessons/${lessonId}/questions`, { body })
        .then((r) => r.data.data)
        .catch((err) => {
            if (!isOffline(err)) throw err;
            return demoStore.demoCreateQuestion(lessonId, body);
        });

export const deleteQuestion = (id) =>
    api
        .delete(`/questions/${id}`)
        .then((r) => r.data)
        .catch((err) => {
            if (!isOffline(err)) throw err;
            return demoStore.demoDeleteQuestion(id);
        });

export const createAnswer = (questionId, body) =>
    api
        .post(`/questions/${questionId}/answers`, { body })
        .then((r) => r.data.data)
        .catch((err) => {
            if (!isOffline(err)) throw err;
            return demoStore.demoCreateAnswer(questionId, body);
        });

export const deleteAnswer = (id) =>
    api
        .delete(`/answers/${id}`)
        .then((r) => r.data)
        .catch((err) => {
            if (!isOffline(err)) throw err;
            return demoStore.demoDeleteAnswer(id);
        });
