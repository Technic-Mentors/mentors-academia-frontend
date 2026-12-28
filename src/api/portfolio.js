import { api } from "./client.js";
import { isOffline } from "./offline.js";
import * as demoStore from "../data/demoStore.js";

export const listMySubmissions = () =>
    api
        .get("/portfolio/my-submissions")
        .then((r) => r.data.data)
        .catch((err) => {
            if (!isOffline(err)) throw err;
            return demoStore.demoListMySubmissions();
        });

export const listMyPortfolio = () =>
    api
        .get("/portfolio/mine")
        .then((r) => r.data.data)
        .catch((err) => {
            if (!isOffline(err)) throw err;
            return demoStore.demoListMyPortfolio();
        });

export const getPublicPortfolio = (studentId) =>
    api
        .get(`/portfolio/public/${studentId}`)
        .then((r) => r.data.data)
        .catch((err) => {
            if (!isOffline(err)) throw err;
            return demoStore.demoGetPublicPortfolio(studentId);
        });

export const addToPortfolio = (payload) =>
    api
        .post("/portfolio", payload)
        .then((r) => r.data.data)
        .catch((err) => {
            if (!isOffline(err)) throw err;
            return demoStore.demoAddToPortfolio(payload);
        });

export const updatePortfolioItem = (id, payload) =>
    api
        .patch(`/portfolio/${id}`, payload)
        .then((r) => r.data.data)
        .catch((err) => {
            if (!isOffline(err)) throw err;
            return demoStore.demoUpdatePortfolioItem(id, payload);
        });

export const removeFromPortfolio = (id) =>
    api
        .delete(`/portfolio/${id}`)
        .then((r) => r.data)
        .catch((err) => {
            if (!isOffline(err)) throw err;
            return demoStore.demoRemoveFromPortfolio(id);
        });
