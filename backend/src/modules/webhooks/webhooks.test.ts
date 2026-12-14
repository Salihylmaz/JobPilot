import { beforeEach, describe, expect, it, vi } from "vitest";
import request from "supertest";
import { app } from "../../app.js";
import { resetDb } from "../../test/helpers.js";
import { addEmailJob } from "../../queue/emails.queue.js";
import { countEmails, postSignedWebhook, registerAndLogin } from "../../test/helpers.js";

// Kuyruğu sahtele: testler gerçek Redis'e bağlanmasın.
vi.mock("../../queue/emails.queue.js", () => ({
    addEmailJob: vi.fn().mockResolvedValue({ id: "1" }),
}));

const payload = {
    userId: 1,
    messageId: "msg-1",
    from: "ik@sirket.com",
    subject: "Mülakat daveti",
    body: "Merhaba, sizinle görüşmek istiyoruz.",
};

describe("POST /webhooks/emails", () => {
    beforeEach(async () => {
        await resetDb();
        vi.clearAllMocks();
    });

    it("imza header'ı yoksa 401 döner", async () => {
        const res = await request(app).post("/webhooks/emails").send(payload);
        expect(res.status).toBe(401);
    });

    it("yanlış imza ile 401 döner", async () => {
        const res = await request(app)
            .post("/webhooks/emails")
            .set("x-signature", "0".repeat(64))
            .send(payload);
        expect(res.status).toBe(401);
    });

    beforeEach(async () => {
        await resetDb();
        vi.clearAllMocks();
        // resetDb "RESTART IDENTITY" yaptığı için bu kullanıcı hep id=1 olur
        await registerAndLogin("a@test.com");
    });

    it("doğru imza ile 202 döner, kayıt oluşur ve kuyruğa eklenir", async () => {
        const res = await postSignedWebhook(payload);
        console.log("STATUS:", res.status, "BODY:", JSON.stringify(res.body));
        expect(res.status).toBe(202);
        expect(await countEmails()).toBe(1);
        expect(addEmailJob).toHaveBeenCalledTimes(1);

    });

    it("aynı e-posta iki kez gelirse tek kayıt ve tek kuyruk işi olur", async () => {
        const first = await postSignedWebhook(payload);
        const second = await postSignedWebhook(payload);
        expect(first.status).toBe(202);
        expect(second.status).toBe(202); // sağlayıcı tekrar denemesin diye başarı dön
        expect(await countEmails()).toBe(1);
        expect(addEmailJob).toHaveBeenCalledTimes(1);
    });

    it("geçersiz gövde (messageId yok) 400 döner ve kayıt oluşmaz", async () => {
        const { messageId, ...eksik } = payload;
        const res = await postSignedWebhook(eksik);
        expect(res.status).toBe(400);
        expect(await countEmails()).toBe(0);
    });

    it("olmayan kullanıcı için 404 döner ve kayıt oluşmaz", async () => {
        const res = await postSignedWebhook({ ...payload, userId: 999 });
        expect(res.status).toBe(404);
        expect(await countEmails()).toBe(0);
    });

    it("kuyruğa ekleme başarısız olursa 500 döner ve kayıt geri alınır", async () => {
        vi.mocked(addEmailJob).mockRejectedValueOnce(new Error("redis düştü"));
        const res = await postSignedWebhook(payload);
        expect(res.status).toBe(500);
        expect(await countEmails()).toBe(0);

        // Sağlayıcı yeniden gönderince bu sefer işlenmeli
        const retry = await postSignedWebhook(payload);
        expect(retry.status).toBe(202);
        expect(await countEmails()).toBe(1);
    });

    it("aynı anda gelen iki özdeş istek tek kayıt oluşturur (race condition)", async () => {
        await Promise.all([postSignedWebhook(payload), postSignedWebhook(payload)]);
        expect(await countEmails()).toBe(1);
        expect(addEmailJob).toHaveBeenCalledTimes(1);
    });
});