import type { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import { env } from "../../config/env.js";

export function requireAuth(req: Request, res: Response, next: NextFunction) {

    const header = req.headers.authorization;
    if (!header || !header.startsWith("Bearer ")) {
        return res.status(401).json({ error: "Giriş gerekli" });
    }

    const token = header.slice("Bearer ".length);

    try {

        const payload = jwt.verify(token, env.JWT_SECRET, { algorithms: ["HS256"] });

        const userId = Number(typeof payload === "string" ? NaN : payload.sub);
        if (!Number.isInteger(userId)) {
            return res.status(401).json({ error: "Geçersiz token" });
        }

        req.user = { id: userId };
        return next();
    } catch {
        return res.status(401).json({ error: "Geçersiz ya da süresi dolmuş token" });
    }
}