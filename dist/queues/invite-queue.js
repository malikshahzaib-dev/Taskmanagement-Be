"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.inviteQueue = void 0;
const bullmq_1 = require("bullmq");
const connection = {
    host: process.env.REDIS_HOST,
    port: parseInt(process.env.REDIS_PORT || '6379'),
    password: process.env.REDIS_PASSWORD,
    maxRetriesPerRequest: null,
};
exports.inviteQueue = new bullmq_1.Queue("invite-queue", {
    connection,
});
