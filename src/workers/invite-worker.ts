import { Worker } from "bullmq";
import { redis } from "../redis/redis";
import { sendMail } from "../utils/emailService";

const worker = new Worker(
  "invite-queue",
  async (job) => {
    console.log("Processing job:", job.data);

    const { email, subject, message,teamId } = job.data;

    console.log(`Sending invite to ${email} for team ${teamId}`);

    await sendMail(email, subject, message);
  },
  {
    connection: redis,
  }
);

worker.on("completed", (job) => {
  console.log(`Job ${job.id} completed successfully`);
});

worker.on("failed", (job, err) => {
  console.error(`Job ${job?.id} failed with error: ${err.message}`);
});