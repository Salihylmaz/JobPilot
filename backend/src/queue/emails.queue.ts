import { Queue } from "bullmq";
import { createRedisConnection } from "./connection.js";

export const EMAILS_QUEUE_NAME = "emails";

export interface EmailJobData {
    messageId: string;
    from: string;
    subject: string;
    body: string;
}

export const emailsQueue = new Queue<EmailJobData>(EMAILS_QUEUE_NAME, {
    connection: createRedisConnection(),
    defaultJobOptions: {
        attempts: 5,
        backoff: { type: "exponential", delay: 1000 },
        removeOnComplete: 1000, // son 1000 tamamlanan işi tut, Redis şişmesin
        removeOnFail: 1000,
    },
});

export async function addEmailJob(data: EmailJobData) {
    return emailsQueue.add("process-email", data);
}