import { z } from "zod";

export const registerSchema = z.object({
  name: z.string().trim().min(1, "isim gerekli").max(255),
  email: z.string().trim().toLowerCase().email("geçerli bir e-posta girin").max(255),
  password: z.string().min(8, "şifre en az 8 karakter olmalı").max(128),
});

export type RegisterInput = z.infer<typeof registerSchema>;

export const loginSchema = z.object({
  name: z.string().trim().min(1, "isim girmeniz gereklidir").max(255),
  email: z.string().trim().toLowerCase().email("geçerli bir e-posta giriniz").max(255),
  password: z.string().min(8, "şifre en az 8 karakter olmalıdır").max(128),
});

export type LoginInput = z.infer<typeof loginSchema>;
