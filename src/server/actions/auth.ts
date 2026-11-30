"use server";

import { signUpSchema, type SignUpInput } from "~/lib/schemas/auth";
import { hashPassword } from "~/server/auth/password";
import { db } from "~/server/db";
import { isPrismaError, PRISMA_ERROR } from "~/server/prisma-errors";

export type RegisterResult =
  | { ok: true }
  | {
      ok: false;
      error: "VALIDATION";
      fieldErrors: Partial<Record<keyof SignUpInput, string[]>>;
    }
  | { ok: false; error: "EMAIL_TAKEN" | "UNKNOWN" };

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

  try {
    await db.user.create({
      data: { name, email, password: await hashPassword(password) },
    });
  } catch (error) {
    if (isPrismaError(error, PRISMA_ERROR.UNIQUE_CONSTRAINT)) {
      return { ok: false, error: "EMAIL_TAKEN" };
    }
    console.error("register failed", error);
    return { ok: false, error: "UNKNOWN" };
  }

  return { ok: true };
}
