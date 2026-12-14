import { Worker, type Job } from "bullmq";
import { createRedisConnection } from "./connection.js";
import { EMAILS_QUEUE_NAME, type EmailJobData } from "./emails.queue.js";

async function processEmail(job: Job<EmailJobData>) {
    console.log(
        `[worker] iş alındı id=${job.id} messageId=${job.data.messageId} deneme=${job.attemptsMade + 1}`,
    );
    // Gün 10-11'de buraya sınıflandırma ve çıkarma gelecek.
}

export const emailsWorker = new Worker<EmailJobData>(
    EMAILS_QUEUE_NAME,
    processEmail,
    { connection: createRedisConnection(), concurrency: 5 },
);

emailsWorker.on("completed", (job) => {
    console.log(`[worker] tamamlandı id=${job.id}`);
});

emailsWorker.on("failed", (job, err) => {
    console.error(
        `[worker] hata id=${job?.id} deneme=${job?.attemptsMade}/${job?.opts.attempts}: ${err.message}`,
    );
});

// Redis bağlantı hataları gibi iş dışı hatalar yakalanmazsa süreç çöker.
emailsWorker.on("error", (err) => {
    console.error("[worker] genel hata:", err.message);
});