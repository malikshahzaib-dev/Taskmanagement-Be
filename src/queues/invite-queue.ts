import { Queue } from "bullmq";
import { redis } from "../redis/redis"; // ya jahan bhi tumhara redis config hai

export const inviteQueue = new Queue("invite-queue", {
  connection: redis,
});