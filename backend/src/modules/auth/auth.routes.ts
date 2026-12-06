import { Router } from "express";
import { registerSchema, loginSchema } from "./auth.schemas.js";
import { registerUser, EmailAlreadyExistsError, loginUser, InvalidCredentialsError } from "./auth.service.js";
import { eq } from "drizzle-orm";
import { db } from "../../db/client.js";
import { users } from "../../db/schema.js";
import { requireAuth } from "./auth.middleware.js";
import { loginLimiter, registerLimiter } from "./auth.rateLimit.js";

export const authRouter = Router();

authRouter.post("/register", registerLimiter, async (req, res) => {
    const parsed = registerSchema.safeParse(req.body);
    if (!parsed.success) {
        return res.status(400).json({
            error: "Geçersiz istek",
            details: parsed.error.flatten().fieldErrors,
        });
    }

    try {
        const user = await registerUser(parsed.data);
        return res.status(201).json(user);
    } catch (err) {
        if (err instanceof EmailAlreadyExistsError) {
            return res.status(409).json({ error: "Bu e-posta zaten kayıtlı" });
        }
        console.error(err);
        return res.status(500).json({ error: "Sunucu hatası" });
    }
});

authRouter.post("/login", registerLimiter, async (req, res) => {
    const parsed = loginSchema.safeParse(req.body);
    if (!parsed.success) {
        return res.status(400).json({
            error: "Geçersiz istek",
            details: parsed.error.flatten().fieldErrors,
        });
    }

    try {
        const result = await loginUser(parsed.data);
        return res.status(200).json(result);
    } catch (err) {
        if (err instanceof InvalidCredentialsError) {
            return res.status(401).json({ error: "E-posta ya da şifre hatalı" });
        }
        console.error(err);
        return res.status(500).json({ error: "Sunucu hatası" });
    }
});

authRouter.get("/me", requireAuth, async (req, res) => {
    const [user] = await db
        .select({ id: users.id, name: users.name, email: users.email })
        .from(users)
        .where(eq(users.id, req.user!.id));

    if (!user) {
        return res.status(404).json({ error: "Kullanıcı bulunamadı" });
    }
    return res.json(user);
});