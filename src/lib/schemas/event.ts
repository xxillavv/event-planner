import { z } from "zod";

import { Importance } from "../../../generated/prisma/enums";

export const importanceSchema = z.nativeEnum(Importance, {
  errorMap: () => ({ message: "Оберіть важливість" }),
});

const idSchema = z.string().cuid();
const versionSchema = z.number().int().nonnegative();

export const eventInputSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, "Введіть назву")
    .max(200, "Назва має бути не довше 200 символів"),
  description: z
    .string()
    .trim()
    .max(2000, "Опис має бути не довше 2000 символів")
    .default(""),
  date: z.date({
    errorMap: (_issue, ctx) => ({
      message:
        ctx.data === undefined || ctx.data === null
          ? "Оберіть дату й час"
          : "Некоректна дата",
    }),
  }),
  importance: importanceSchema.default(Importance.NORMAL),
});

export const updateEventSchema = eventInputSchema.extend({
  id: idSchema,
  version: versionSchema,
});

export const deleteEventSchema = z.object({
  id: idSchema,
  version: versionSchema,
});

export const eventByIdSchema = z.object({
  id: idSchema,
});

export const listEventsSchema = z
  .object({
    from: z.date().optional(),
    to: z.date().optional(),
    importance: z.array(importanceSchema).optional(),
    search: z.string().trim().max(100).optional(),
  })
  .refine(({ from, to }) => !from || !to || from < to, {
    message: "Дата початку має бути раніше дати кінця",
    path: ["to"],
  });

export type EventInput = z.input<typeof eventInputSchema>;
export type UpdateEventInput = z.input<typeof updateEventSchema>;
export type DeleteEventInput = z.infer<typeof deleteEventSchema>;
export type ListEventsInput = z.input<typeof listEventsSchema>;
