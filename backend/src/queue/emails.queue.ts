import { Queue } from "bullmq";
import { createRedisConnection } from "./connection.js";
import { createHash } from "node:crypto";

export const EMAILS_QUEUE_NAME = "emails";

export interface EmailJobData {
    userId: number;
    messageId: string;
    from: string;
    subject: string;
    body: string;
}

export async function addEmailJob(data: EmailJobData) {
    const jobId = createHash("sha256")
        .update(`${data.userId}:${data.messageId}`)
        .digest("hex");

    return emailsQueue.add("process-email", data, { jobId });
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

