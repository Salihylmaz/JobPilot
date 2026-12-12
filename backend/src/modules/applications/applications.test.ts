import { beforeEach, describe, expect, it } from "vitest";
import request from "supertest";
import { app } from "../../app.js";
import { registerAndLogin, resetDb } from "../../test/helpers.js";

describe("applications", () => {
    let tokenA: string;
    let tokenB: string;

    beforeEach(async () => {
        await resetDb();
        tokenA = await registerAndLogin("a@test.com");
        tokenB = await registerAndLogin("b@test.com");
    });

    it("token olmadan 401 döner", async () => {
        const res = await request(app).get("/applications");
        expect(res.status).toBe(401);
    });

    it("kullanıcı kendi başvurusunu oluşturup okuyabilir", async () => {
        const created = await request(app)
            .post("/applications")
            .set("Authorization", `Bearer ${tokenA}`)
            .send({ company: "Acme", role: "Backend" });
        expect(created.status).toBe(201);
        expect(created.body.status).toBe("draft");

        const got = await request(app)
            .get(`/applications/${created.body.id}`)
            .set("Authorization", `Bearer ${tokenA}`);
        expect(got.status).toBe(200);
    });

    // A'nın bir başvurusunu oluşturur, id'sini döner
    async function createAsA() {
        const res = await request(app)
            .post("/applications")
            .set("Authorization", `Bearer ${tokenA}`)
            .send({ company: "Acme", role: "Backend" });
        return res.body.id as string;
    }

    async function getAsA(id: string) {
        return request(app)
            .get(`/applications/${id}`)
            .set("Authorization", `Bearer ${tokenA}`);
    }

    it("IDOR: B, A'nın başvurusunu OKUYAMAZ", async () => {
        const id = await createAsA();
        const res = await request(app)
            .get(`/applications/${id}`)
            .set("Authorization", `Bearer ${tokenB}`);
        expect(res.status).toBe(404);
    });

    it("IDOR: B, A'nın başvurusunu GÜNCELLEYEMEZ", async () => {
        const id = await createAsA();
        const res = await request(app)
            .patch(`/applications/${id}`)
            .set("Authorization", `Bearer ${tokenB}`)
            .send({ status: "offer" });
        expect(res.status).toBe(404);

        // Veri de değişmemiş olmalı
        const still = await getAsA(id);
        expect(still.body.status).toBe("draft");
    });

    it("IDOR: B, A'nın başvurusunu SİLEMEZ", async () => {
        const id = await createAsA();
        const res = await request(app)
            .delete(`/applications/${id}`)
            .set("Authorization", `Bearer ${tokenB}`);
        expect(res.status).toBe(404);

        // Kayıt hâlâ duruyor olmalı
        const still = await getAsA(id);
        expect(still.status).toBe(200);
    });

    it("IDOR: B'nin listesinde A'nın başvurusu görünmez", async () => {
        await createAsA();
        const res = await request(app)
            .get("/applications")
            .set("Authorization", `Bearer ${tokenB}`);
        expect(res.status).toBe(200);
        expect(res.body).toEqual([]);
    });

    it("geçersiz gövde 400 döner", async () => {
        const res = await request(app)
            .post("/applications")
            .set("Authorization", `Bearer ${tokenA}`)
            .send({ company: "" });
        expect(res.status).toBe(400);
    });

    it("geçersiz id 400 döner", async () => {
        const res = await request(app)
            .get("/applications/abc")
            .set("Authorization", `Bearer ${tokenA}`);
        expect(res.status).toBe(400);
    });
});