import { TRPCClientError } from "@trpc/client";

import { type EventInput } from "~/lib/schemas/event";
import { type AppRouter } from "~/server/api/root";
import { firstFieldErrors, type FieldErrors } from "~/shared/lib/field-errors";

const FALLBACK_MESSAGE = "Щось пішло не так. Спробуйте ще раз";

export type EventFormFeedback = {
  fieldErrors?: FieldErrors<EventInput>;
  formError?: string;
  action?: { label: string; onClick: () => void };
};

export const isTRPCError = (
  error: unknown,
): error is TRPCClientError<AppRouter> => error instanceof TRPCClientError;

export const toFormFeedback = (error: unknown): EventFormFeedback => {
  if (!isTRPCError(error)) return { formError: FALLBACK_MESSAGE };

  const fieldErrors = error.data?.zodError?.fieldErrors;
  if (fieldErrors && Object.keys(fieldErrors).length > 0) {
    return { fieldErrors: firstFieldErrors(fieldErrors) };
  }

  return { formError: error.message || FALLBACK_MESSAGE };
};
