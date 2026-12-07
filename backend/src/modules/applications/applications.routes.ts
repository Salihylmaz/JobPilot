import { Router } from "express";
import type { Request, Response } from "express";
import { requireAuth } from "../auth/auth.middleware.js";
import {
    createApplicationSchema,
    updateApplicationSchema,
    idParamSchema,
} from "./applications.schemas.js";
import {
    createApplication,
    listApplications,
    getApplication,
    updateApplication,
    deleteApplication,
} from "./applications.service.js";

export const applicationsRouter = Router();

// Bu router'daki tüm route'lar giriş gerektirir.
applicationsRouter.use(requireAuth);

// Beklenmedik hatayı yakalayıp 500 döndüren küçük sarmalayıcı.
// Detay sadece sunucu logunda, kullanıcıya gösterilmez.
function handle(fn: (req: Request, res: Response) => Promise<unknown>) {
    return async (req: Request, res: Response) => {
        try {
            await fn(req, res);
        } catch (err) {
            console.error(err);
            res.status(500).json({ error: "Sunucu hatası" });
        }
    };
}

applicationsRouter.post(
    "/",
    handle(async (req, res) => {
        const parsed = createApplicationSchema.safeParse(req.body);
        if (!parsed.success) {
            return res.status(400).json({
                error: "Geçersiz istek",
                details: parsed.error.flatten().fieldErrors,
            });
        }
        const created = await createApplication(req.user!.id, parsed.data);
        return res.status(201).json(created);
    }),
);

applicationsRouter.get(
    "/",
    handle(async (req, res) => {
        const list = await listApplications(req.user!.id);
        return res.json(list);
    }),
);

applicationsRouter.get(
    "/:id",
    handle(async (req, res) => {
        const id = idParamSchema.safeParse(req.params.id);
        if (!id.success) return res.status(400).json({ error: "Geçersiz id" });

        const row = await getApplication(req.user!.id, id.data);
        if (!row) return res.status(404).json({ error: "Başvuru bulunamadı" });
        return res.json(row);
    }),
);

applicationsRouter.patch(
    "/:id",
    handle(async (req, res) => {
        const id = idParamSchema.safeParse(req.params.id);
        if (!id.success) return res.status(400).json({ error: "Geçersiz id" });

        const parsed = updateApplicationSchema.safeParse(req.body);
        if (!parsed.success) {
            return res.status(400).json({
                error: "Geçersiz istek",
                details: parsed.error.flatten().fieldErrors,
            });
        }

        const row = await updateApplication(req.user!.id, id.data, parsed.data);
        if (!row) return res.status(404).json({ error: "Başvuru bulunamadı" });
        return res.json(row);
    }),
);

applicationsRouter.delete(
    "/:id",
    handle(async (req, res) => {
        const id = idParamSchema.safeParse(req.params.id);
        if (!id.success) return res.status(400).json({ error: "Geçersiz id" });

        const row = await deleteApplication(req.user!.id, id.data);
        if (!row) return res.status(404).json({ error: "Başvuru bulunamadı" });
        return res.status(204).send();
    }),
);