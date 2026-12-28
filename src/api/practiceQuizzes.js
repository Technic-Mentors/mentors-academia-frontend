import { api } from "./client.js";
import { isOffline } from "./offline.js";
import * as demoStore from "../data/demoStore.js";

export const listPracticeQuizzes = (params) =>
    api
        .get("/practice-quizzes", { params })
        .then((r) => r.data.data)
        .catch((err) => {
            if (!isOffline(err)) throw err;
            return demoStore.demoListPracticeQuizzes(params);
        });

export const getPracticeQuiz = (id) =>
    api
        .get(`/practice-quizzes/${id}`)
        .then((r) => r.data.data)
        .catch((err) => {
            if (!isOffline(err)) throw err;
            return demoStore.demoGetPracticeQuiz(id);
        });

export const createPracticeQuiz = (payload) =>
    api
        .post("/practice-quizzes", payload)
        .then((r) => r.data.data)
        .catch((err) => {
            if (!isOffline(err)) throw err;
            return demoStore.demoCreatePracticeQuiz(payload);
        });

export const deletePracticeQuiz = (id) =>
    api
        .delete(`/practice-quizzes/${id}`)
        .then((r) => r.data)
        .catch((err) => {
            if (!isOffline(err)) throw err;
            return demoStore.demoDeletePracticeQuiz(id);
        });

export const submitPracticeAttempt = (id, answers) =>
    api
        .post(`/practice-quizzes/${id}/attempts`, { answers })
        .then((r) => r.data.data)
        .catch((err) => {
            if (!isOffline(err)) throw err;
            return demoStore.demoSubmitPracticeAttempt(id, answers);
        });
