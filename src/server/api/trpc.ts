import { initTRPC, TRPCError } from "@trpc/server";
import superjson from "superjson";
import { ZodError } from "zod";

import { auth } from "~/server/auth";
import { db } from "~/server/db";
import { isPrismaError, PRISMA_ERROR } from "~/server/prisma-errors";

export const createTRPCContext = async (opts: { headers: Headers }) => {
  const session = await auth();

  return {
    db,
    session,
    ...opts,
  };
};

const t = initTRPC.context<typeof createTRPCContext>().create({
  transformer: superjson,
  errorFormatter({ shape, error }) {
    return {
      ...shape,
      data: {
        ...shape.data,
        zodError:
          error.cause instanceof ZodError ? error.cause.flatten() : null,
      },
    };
  },
});

export const createCallerFactory = t.createCallerFactory;

export const createTRPCRouter = t.router;

const timingMiddleware = t.middleware(async ({ next, path }) => {
  const start = Date.now();

  const result = await next();

  const end = Date.now();
  console.log(`[TRPC] ${path} took ${end - start}ms to execute`);

  return result;
});

const errorMappingMiddleware = t.middleware(async ({ next, path }) => {
  const result = await next();
  if (result.ok) return result;

  const { error } = result;

  if (isPrismaError(error.cause, PRISMA_ERROR.RECORD_NOT_FOUND)) {
    throw new TRPCError({ code: "NOT_FOUND", message: "Запис не знайдено" });
  }

  if (error.code === "INTERNAL_SERVER_ERROR") {
    console.error(`[TRPC] ${path} failed`, error.cause ?? error);
    throw new TRPCError({
      code: "INTERNAL_SERVER_ERROR",
      message: "Щось пішло не так. Спробуйте ще раз",
    });
  }

  return result;
});

export const publicProcedure = t.procedure
  .use(timingMiddleware)
  .use(errorMappingMiddleware);

export const protectedProcedure = t.procedure
  .use(timingMiddleware)
  .use(errorMappingMiddleware)
  .use(({ ctx, next }) => {
    if (!ctx.session?.user) {
      throw new TRPCError({ code: "UNAUTHORIZED" });
    }
    return next({
      ctx: {
        session: { ...ctx.session, user: ctx.session.user },
      },
    });
  });
