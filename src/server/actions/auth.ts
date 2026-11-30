"use server";

import { AuthError, CredentialsSignin } from "next-auth";
import { redirect } from "next/navigation";

import {
  signInSchema,
  signUpSchema,
  type SignInInput,
  type SignUpInput,
} from "~/lib/schemas/auth";
import { signIn, signOut } from "~/server/auth";
import { hashPassword } from "~/server/auth/password";
import { db } from "~/server/db";
import { isPrismaError, PRISMA_ERROR } from "~/server/prisma-errors";

export type LoginResult =
  | {
      ok: false;
      error: "VALIDATION";
      fieldErrors: Partial<Record<keyof SignInInput, string[]>>;
    }
  | { ok: false; error: "INVALID_CREDENTIALS" | "UNKNOWN" };

export async function login(input: unknown): Promise<LoginResult> {
  const parsed = signInSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      error: "VALIDATION",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  try {
    await signIn("credentials", { ...parsed.data, redirect: false });
  } catch (error) {
    if (error instanceof CredentialsSignin) {
      return { ok: false, error: "INVALID_CREDENTIALS" };
    }
    if (error instanceof AuthError) {
      console.error("login failed", error);
      return { ok: false, error: "UNKNOWN" };
    }
    throw error;
  }

  redirect("/");
}

export async function loginWithGoogle() {
  await signIn("google", { redirectTo: "/" });
}

export async function logout() {
  await signOut({ redirectTo: "/login" });
}

export type RegisterResult =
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

  try {
    await signIn("credentials", { email, password, redirect: false });
  } catch (error) {
    if (!(error instanceof AuthError)) throw error;
    console.error("sign in after register failed", error);
    redirect("/login");
  }

  redirect("/");
}
