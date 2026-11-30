import { z } from "zod";

const emailSchema = z
  .string()
  .trim()
  .toLowerCase()
  .min(1, "Введіть email")
  .email("Некоректний email");

export const signInSchema = z.object({
  email: emailSchema,
  password: z.string().min(1, "Введіть пароль").max(128, "Пароль задовгий"),
});

export const signUpSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Введіть ім'я")
    .max(100, "Ім'я має бути не довше 100 символів"),
  email: emailSchema,
  password: z
    .string()
    .min(8, "Пароль має містити щонайменше 8 символів")
    .max(72, "Пароль має бути не довше 72 символів"),
});

export type SignInInput = z.infer<typeof signInSchema>;
export type SignUpInput = z.infer<typeof signUpSchema>;
