import { emailsWorker } from "./queue/emails.worker.js";

console.log("[worker] başlatıldı, iş bekleniyor...");

async function shutdown(signal: string) {
    console.log(`[worker] ${signal} alındı, kapatılıyor...`);
    await emailsWorker.close(); // çalışan işin bitmesini bekler
    process.exit(0);
}

process.on("SIGINT", () => void shutdown("SIGINT"));
process.on("SIGTERM", () => void shutdown("SIGTERM"));