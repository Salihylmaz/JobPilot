import { Router } from "express";
import { registerSchema, loginSchema } from "./auth.schemas.js";
import { registerUser, EmailAlreadyExistsError, loginUser, InvalidCredentialsError } from "./auth.service.js";


export const authRouter = Router();

authRouter.post("/register", async (req, res) => {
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

authRouter.post("/login", async (req, res) => {
    const parsed = registerSchema.safeParse(req.body);
    if (!parsed.success) {
        return res.status(400).json({
            error: "Geçersiz istek",
            details: parsed.error.flatten().fieldErrors,
        });
    }
    try {
        const findUser = db.select().from(users).where(eq(users.email, input.email));

    }
})