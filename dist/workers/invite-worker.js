"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const bullmq_1 = require("bullmq");
const ioredis_1 = __importDefault(require("ioredis"));
const email_service_1 = require("../services/email-service");
const connection = new ioredis_1.default(process.env.REDIS_URL);
const worker = new bullmq_1.Worker("invite-queue", async (job) => {
    if (job.name === "send-invite") {
        const { email, inviteLink } = job.data;
        await (0, email_service_1.sendMail)(email, "Team Invitation", `Click here: ${inviteLink}`);
    }
}, { connection });
worker.on("completed", (job) => {
    console.log(`Job completed: ${job.id}`);
});
worker.on("failed", (job, err) => {
    console.error(`Job failed: ${job?.id}`, err);
});
