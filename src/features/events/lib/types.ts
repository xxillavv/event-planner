import { type RouterOutputs } from "~/trpc/react";

export type CalendarEvent = RouterOutputs["event"]["list"][number];
