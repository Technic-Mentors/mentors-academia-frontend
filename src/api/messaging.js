import { api } from "./client.js";
import { isOffline } from "./offline.js";
import * as demoStore from "../data/demoStore.js";

export const listMyConversations = () =>
    api
        .get("/conversations")
        .then((r) => r.data.data)
        .catch((err) => {
            if (!isOffline(err)) throw err;
            return demoStore.demoListMyConversations();
        });

export const startConversation = (courseId, studentId) =>
    api
        .post("/conversations", { courseId, studentId })
        .then((r) => r.data.data)
        .catch((err) => {
            if (!isOffline(err)) throw err;
            return demoStore.demoStartConversation(courseId, studentId);
        });

export const listMessages = (conversationId) =>
    api
        .get(`/conversations/${conversationId}/messages`)
        .then((r) => r.data.data)
        .catch((err) => {
            if (!isOffline(err)) throw err;
            return demoStore.demoListMessages(conversationId);
        });

export const sendMessage = (conversationId, body) =>
    api
        .post(`/conversations/${conversationId}/messages`, { body })
        .then((r) => r.data.data)
        .catch((err) => {
            if (!isOffline(err)) throw err;
            return demoStore.demoSendMessage(conversationId, body);
        });
