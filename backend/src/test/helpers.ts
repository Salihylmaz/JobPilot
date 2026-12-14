import { sql } from "drizzle-orm";
import request from "supertest";
import { app } from "../app.js";
import { db } from "../db/client.js";
import { createHmac } from "node:crypto";
import { env } from "../config/env.js";
import { emails } from "../db/schema.js";

export function assertTestDatabase() {
    if (!process.env.DATABASE_URL?.includes("_test")) {
        throw new Error("Testler yalnızca *_test veritabanında çalışır");
    }
}

export async function resetDb() {
    assertTestDatabase();
    await db.execute(sql`TRUNCATE users RESTART IDENTITY CASCADE`);
}

export async function registerAndLogin(email: string) {
    await request(app)
        .post("/auth/register")
        .send({ name: "Test", email, password: "sifre12345" });
    const res = await request(app)
        .post("/auth/login")
        .send({ email, password: "sifre12345" });
    return res.body.token as string;
}

export function postSignedWebhook(payload: object) {
    const raw = JSON.stringify(payload);
    const signature = createHmac("sha256", env.WEBHOOK_SECRET)
        .update(raw)
        .digest("hex");
    return request(app)
        .post("/webhooks/emails")
        .set("Content-Type", "application/json")
        .set("x-signature", signature)
        .send(raw);
}

export async function countEmails() {
    const rows = await db.select().from(emails);
    return rows.length;
}