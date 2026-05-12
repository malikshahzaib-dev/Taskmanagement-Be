import { Job, Worker } from "bullmq";
import { sendMail } from "../utils/emailService";
import { redis } from "../redis/redis";

console.log("🚀 Auth Worker Started...");

export const authWorker = new Worker(
  "auth-queue",

  async (job) => {
    const { name, email, type, subject, organizationName, message } = job.data;

    switch (type) {
      case "SEND-SIGNUP-EMAIL":
        await sendMail(
          email,
          "Welcome",
          `Hello ${name}, Welcome to ${organizationName}`
        );
        break;

      case "SEND-OTP":
        await sendMail(email, subject, message);
        break;

      default:
        console.log("Unknown job type:", type);
    }
  },

  {
    connection: redis,
  }
);

authWorker.on("completed", (job) => {
  console.log(`Auth job ${job.id} completed successfully`);
});

authWorker.on("failed", (job, err) => {
  console.error(`Auth job ${job?.id} failed with error: ${err.message}`);
});