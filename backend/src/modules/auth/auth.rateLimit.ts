import { rateLimit } from "express-rate-limit";

// Giriş denemeleri: 15 dakikada IP başına en fazla 10
export const loginLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 10,
    standardHeaders: true,
    legacyHeaders: false,
    message: { error: "Çok fazla giriş denemesi, lütfen daha sonra tekrar deneyin" },
    skip: () => process.env.NODE_ENV === "test",
});

// Kayıt: saatte IP başına en fazla 5
export const registerLimiter = rateLimit({
    windowMs: 60 * 60 * 1000,
    limit: 5,
    standardHeaders: true,
    legacyHeaders: false,
    message: { error: "Çok fazla kayıt denemesi, lütfen daha sonra tekrar deneyin" },
    skip: () => process.env.NODE_ENV === "test",
});