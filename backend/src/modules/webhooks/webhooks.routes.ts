import { Router } from "express";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "../../db/client.js";
import { emails, users } from "../../db/schema.js";
import { addEmailJob } from "../../queue/emails.queue.js";
import { verifySignature } from "./verifySignature.js";

export const webhooksRouter = Router();

const webhookEmailSchema = z.object({
    userId: z.number().int().positive(),
    messageId: z.string().min(1).max(255), // emails.message_id varchar(255)
    from: z.string().min(1).max(320),
    subject: z.string().max(500), // emails.subject varchar(500)
    body: z.string().min(1).max(100_000),
    receivedAt: z.coerce.date().optional(),
});

webhooksRouter.post("/emails", verifySignature, async (req, res, next) => {
    try {
        // 1. Doğrula
        const parsed = webhookEmailSchema.safeParse(req.body);
        if (!parsed.success) {
            return res.status(400).json({
                error: "Invalid payload",
                details: parsed.error.flatten().fieldErrors,
            });
        }
        const data = parsed.data;

        // 2. Kullanıcı var mı? (emails.user_id için FK olmadığından elle kontrol)
        const [user] = await db
            .select({ id: users.id })
            .from(users)
            .where(eq(users.id, data.userId))
            .limit(1);
        if (!user) {
            return res.status(404).json({ error: "User not found" });
        }

        // 3. Atomik ekleme: var mı diye önce bakmıyoruz, çakışmayı DB çözüyor
        const [inserted] = await db
            .insert(emails)
            .values({
                userId: data.userId,
                messageId: data.messageId,
                subject: data.subject,
                receivedAt: data.receivedAt ?? new Date(),
            })
            .onConflictDoNothing({ target: [emails.userId, emails.messageId] })
            .returning({ id: emails.id });

        // 4. Zaten vardı: kuyruğa ekleme, ama sağlayıcı tekrar denemesin diye başarı dön
        if (!inserted) {
            return res.status(202).json({ ok: true, duplicate: true });
        }

        // 5. Kuyruğa ekle; başarısız olursa kaydı geri al ki yeniden denemede işlenebilsin
        try {
            await addEmailJob({
                userId: data.userId,
                messageId: data.messageId,
                from: data.from,
                subject: data.subject,
                body: data.body,
            });
        } catch (err) {
            await db.delete(emails).where(eq(emails.id, inserted.id));
            throw err; // 500: sağlayıcı yeniden gönderir
        }

        return res.status(202).json({ ok: true });
    } catch (err) {
        next(err);
    }
});