import { eventInputSchema, listEventsSchema } from "~/lib/schemas/event";
import { createTRPCRouter, protectedProcedure } from "~/server/api/trpc";

const eventSelect = {
  id: true,
  title: true,
  description: true,
  date: true,
  importance: true,
  version: true,
} as const;

export const eventRouter = createTRPCRouter({
  list: protectedProcedure.input(listEventsSchema).query(({ ctx, input }) => {
    const { from, to, importance, search } = input;

    return ctx.db.event.findMany({
      where: {
        userId: ctx.session.user.id,
        date: { gte: from, lt: to },
        importance: importance?.length ? { in: importance } : undefined,
        OR: search
          ? [
              { title: { contains: search, mode: "insensitive" } },
              { description: { contains: search, mode: "insensitive" } },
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
});
