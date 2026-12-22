import { api } from "./client.js";
import { isOffline } from "./offline.js";
import * as demoStore from "../data/demoStore.js";

export const getQuizForLesson = (lessonId) =>
    api
        .get(`/lessons/${lessonId}/quiz`)
        .then((r) => r.data.data)
        .catch((err) => {
            if (!isOffline(err)) throw err;
            return demoStore.demoGetQuizForLesson(lessonId);
        });

export const saveQuiz = (lessonId, payload) =>
    api
        .put(`/lessons/${lessonId}/quiz`, payload)
        .then((r) => r.data.data)
        .catch((err) => {
            if (!isOffline(err)) throw err;
            return demoStore.demoSaveQuiz(lessonId, payload);
        });

export const deleteQuiz = (lessonId) =>
    api
        .delete(`/lessons/${lessonId}/quiz`)
        .then((r) => r.data)
        .catch((err) => {
            if (!isOffline(err)) throw err;
            return demoStore.demoDeleteQuiz(lessonId);
        });

export const submitQuizAttempt = (lessonId, answers) =>
    api
        .post(`/lessons/${lessonId}/quiz/attempts`, { answers })
        .then((r) => r.data.data)
        .catch((err) => {
            if (!isOffline(err)) throw err;
            return demoStore.demoSubmitQuizAttempt(lessonId, answers);
        });
