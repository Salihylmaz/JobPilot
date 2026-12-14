import { addEmailJob, emailsQueue } from "./emails.queue.js";

const job = await addEmailJob({
    messageId: `deneme-${Date.now()}`,
    from: "ik@sirket.com",
    subject: "Mülakat daveti",
    body: "Merhaba, sizinle görüşmek istiyoruz.",
});

console.log("iş eklendi, id =", job.id);
await emailsQueue.close(); // bağlantıyı kapat, yoksa süreç açık kalır