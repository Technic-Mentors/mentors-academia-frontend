import { api } from "./client.js";
import axios from "axios";
import { isOffline } from "./offline.js";
import { DEMO_FAQS, DEMO_PLATFORM_STATS, DEMO_SCHOOLS } from "../data/demoContent.js";

const legacyApi = axios.create({
    baseURL: import.meta.env.VITE_LEGACY_API_URL || "http://localhost:8000/api"
});

export const listFaqs = () =>
    api
        .get("/faqs")
        .then((r) => r.data.data)
        .catch((err) => {
            if (!isOffline(err)) throw err;
            return DEMO_FAQS;
        });

export const sendContactMessage = (payload) =>
    api
        .post("/contact", payload)
        .then((r) => r.data)
        .catch((err) => {
            if (!isOffline(err)) throw err;
            // Backend's down - let the demo still "succeed" rather than dead-end on a form submit.
            return { success: true, demo: true };
        });

export const getPlatformStats = () =>
    api
        .get("/platform/stats")
        .then((r) => r.data.data)
        .catch((err) => {
            if (!isOffline(err)) throw err;
            return DEMO_PLATFORM_STATS;
        });

export const listPublicSchools = () =>
    legacyApi
        .get("/school/getAllSchools")
        .then((r) => r.data)
        .catch((err) => {
            if (!isOffline(err)) throw err;
            return DEMO_SCHOOLS;
        });

export const getPublicSchool = (id) =>
    legacyApi
        .get(`/school/getschool/${id}`)
        .then((r) => r.data)
        .catch((err) => {
            if (!isOffline(err)) throw err;
            return DEMO_SCHOOLS.find((school) => school._id === id) || null;
        });
