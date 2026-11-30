import { TRPCError } from "@trpc/server";

import {
  deleteEventSchema,
  eventByIdSchema,
  eventInputSchema,
  listEventsSchema,
  updateEventSchema,
} from "~/lib/schemas/event";
import { createTRPCRouter, protectedProcedure } from "~/server/api/trpc";
import { type db } from "~/server/db";
import { isPrismaError, PRISMA_ERROR } from "~/server/prisma-errors";

const eventSelect = {
  id: true,
  title: true,
  description: true,
  date: true,
  importance: true,
  version: true,
} as const;

const escapeLike = (value: string) => value.replace(/[\\%_]/g, "\\$&");

const handleStaleWrite = async (
  error: unknown,
  database: typeof db,
  where: { id: string; userId: string },
): Promise<never> => {
  if (!isPrismaError(error, PRISMA_ERROR.RECORD_NOT_FOUND)) throw error;

  const exists = await database.event.findFirst({
    where,
    select: { id: true },
  });

  throw exists
    ? new TRPCError({
        code: "CONFLICT",
        message: "Цю подію вже змінили в іншій вкладці або на іншому пристрої",
      })
    : new TRPCError({ code: "NOT_FOUND", message: "Подію не знайдено" });
};

export const eventRouter = createTRPCRouter({
  byId: protectedProcedure
    .input(eventByIdSchema)
    .query(async ({ ctx, input }) => {
      const event = await ctx.db.event.findFirst({
        where: { id: input.id, userId: ctx.session.user.id },
        select: eventSelect,
      });
      if (!event) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "Подію не знайдено",
        });
      }
      return event;
    }),

  list: protectedProcedure.input(listEventsSchema).query(({ ctx, input }) => {
    const { from, to, importance, search } = input;
    const pattern = search ? escapeLike(search) : undefined;

    return ctx.db.event.findMany({
      where: {
        userId: ctx.session.user.id,
        date: { gte: from, lt: to },
        importance: importance?.length ? { in: importance } : undefined,
        OR: pattern
          ? [
              { title: { contains: pattern, mode: "insensitive" } },
              { description: { contains: pattern, mode: "insensitive" } },
            ]
          : undefined,
      },
      orderBy: { date: "asc" },
      select: eventSelect,
    });
  }),

  create: protectedProcedure
    .input(eventInputSchema)
    .mutation(({ ctx, input }) =>
      ctx.db.event.create({
        data: { ...input, userId: ctx.session.user.id },
        select: eventSelect,
      }),
    ),

  update: protectedProcedure
    .input(updateEventSchema)
    .mutation(async ({ ctx, input }) => {
      const { id, version, ...data } = input;
      const userId = ctx.session.user.id;

      try {
        return await ctx.db.event.update({
          where: { id, userId, version },
          data: { ...data, version: { increment: 1 } },
          select: eventSelect,
        });
      } catch (error) {
        return handleStaleWrite(error, ctx.db, { id, userId });
      }
    }),

  delete: protectedProcedure
    .input(deleteEventSchema)
    .mutation(async ({ ctx, input }) => {
      const { id, version } = input;
      const userId = ctx.session.user.id;

      try {
        await ctx.db.event.delete({ where: { id, userId, version } });
        return { id };
      } catch (error) {
        return handleStaleWrite(error, ctx.db, { id, userId });
      }
    }),
});
