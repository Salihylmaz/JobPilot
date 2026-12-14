import { z } from "zod";
import dotenv from 'dotenv';


export const envSchema = z.object({
    NODE_ENV: z.enum(["development", "production", "test"]).default("development"),
    PORT: z.coerce.number().default(3000),
    DATABASE_URL: z.string().url("db linki girin"),
    API_KEY: z.string().min(1, "api key girin").optional(),
    REDIS_URL: z.string().url("redis url girin"),
    JWT_SECRET: z.string().min(32, "jwt secret girin"),
    WEBHOOK_SECRET: z.string().min(32, "webhook secret girin")
});

dotenv.config({ quiet: true });

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
    console.error("Geçersiz env:", parsed.error.flatten().fieldErrors);
    process.exit(1);
}

export const env = parsed.data;
