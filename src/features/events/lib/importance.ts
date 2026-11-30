import { Importance } from "../../../../generated/prisma/enums";

export const importanceLabel: Record<Importance, string> = {
  NORMAL: "Звичайна",
  IMPORTANT: "Важлива",
  CRITICAL: "Критична",
};

export const importanceOptions = Object.values(Importance);
