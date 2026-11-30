"use server";

import { signUpSchema, type SignUpInput } from "~/lib/schemas/auth";
import { hashPassword } from "~/server/auth/password";
import { db } from "~/server/db";

export type RegisterResult =
  | { ok: true }
  | {
      ok: false;
      error: "VALIDATION";
      fieldErrors: Partial<Record<keyof SignUpInput, string[]>>;
    };

export async function register(input: unknown): Promise<RegisterResult> {
  const parsed = signUpSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      error: "VALIDATION",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  const { name, email, password } = parsed.data;

  await db.user.create({
    data: { name, email, password: await hashPassword(password) },
  });

  return { ok: true };
}
