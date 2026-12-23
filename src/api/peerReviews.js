import { api } from "./client.js";
import { isOffline } from "./offline.js";
import * as demoStore from "../data/demoStore.js";

export const listAssignedToMe = (params) =>
    api
        .get("/peer-reviews/assigned-to-me", { params })
        .then((r) => r.data)
        .catch((err) => {
            if (!isOffline(err)) throw err;
            return demoStore.demoListPeerReviewsAssignedToMe(params);
        });

export const submitPeerReview = (id, { score, feedback }) =>
    api
        .patch(`/peer-reviews/${id}`, { score, feedback })
        .then((r) => r.data.data)
        .catch((err) => {
            if (!isOffline(err)) throw err;
            return demoStore.demoSubmitPeerReview(id, { score, feedback });
        });

export const listReviewsForSubmission = (submissionId) =>
    api
        .get(`/task-submissions/${submissionId}/peer-reviews`)
        .then((r) => r.data.data)
        .catch((err) => {
            if (!isOffline(err)) throw err;
            return demoStore.demoListReviewsForSubmission(submissionId);
        });
