import { z } from "zod";

const statusEnum = z.enum(["draft", "applied", "interview", "rejected", "offer"]);

export const createApplicationSchema = z.object({
    company: z.string().trim().min(1, "şirket gerekli").max(255),
    role: z.string().trim().min(1, "pozisyon gerekli").max(255),
    status: statusEnum.optional(),
    appliedAt: z.coerce.date().nullable().optional(),
    notes: z.string().max(5000).nullable().optional(),
});

// Güncellemede her alan isteğe bağlı, ama en az biri olmalı.
export const updateApplicationSchema = createApplicationSchema
    .partial()
    .refine((obj) => Object.keys(obj).length > 0, {
        message: "En az bir alan gerekli",
    });

// URL'deki :id her zaman metin gelir, sayıya çevirip doğruluyoruz.
export const idParamSchema = z.coerce.number().int().positive();

export type CreateApplicationInput = z.infer<typeof createApplicationSchema>;
export type UpdateApplicationInput = z.infer<typeof updateApplicationSchema>;