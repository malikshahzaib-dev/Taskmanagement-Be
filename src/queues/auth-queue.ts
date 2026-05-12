import { Queue } from "bullmq";
import { redis } from "../redis/redis";

export const authQueue = new Queue("auth-queue", {
  connection: redis,
});