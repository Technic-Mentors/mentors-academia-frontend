import { api } from "./client.js";
import { isOffline } from "./offline.js";
import * as demoStore from "../data/demoStore.js";

export const listContactMessages = (params) =>
    api
        .get("/contact", { params })
        .then((r) => r.data)
        .catch((err) => {
            if (!isOffline(err)) throw err;
            return demoStore.demoListContactMessages(params);
        });

export const markContactMessageRead = (id) =>
    api
        .patch(`/contact/${id}/read`)
        .then((r) => r.data.data)
        .catch((err) => {
            if (!isOffline(err)) throw err;
            return demoStore.demoMarkContactMessageRead(id);
        });

export const deleteContactMessage = (id) =>
    api
        .delete(`/contact/${id}`)
        .then((r) => r.data)
        .catch((err) => {
            if (!isOffline(err)) throw err;
            return demoStore.demoDeleteContactMessage(id);
        });

export const replyToContactMessage = (id, payload) =>
    api
        .post(`/contact/${id}/reply`, payload)
        .then((r) => r.data)
        .catch((err) => {
            if (!isOffline(err)) throw err;
            return demoStore.demoReplyToContactMessage(id);
        });
