import { z } from "zod";

import { Importance } from "../../../generated/prisma/enums";

export const importanceSchema = z.nativeEnum(Importance);

const idSchema = z.string().cuid();
const versionSchema = z.number().int().nonnegative();

export const eventInputSchema = z.object({
  title: z.string().trim().min(1).max(200),
  description: z.string().trim().max(2000).default(""),
  date: z.date(),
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
