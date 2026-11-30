"use client";

import { useTransition } from "react";

import {
  isTRPCError,
  toFormFeedback,
} from "~/features/events/lib/mutation-feedback";
import { type CalendarEvent } from "~/features/events/lib/types";
import { api } from "~/trpc/react";
import { ConfirmDialog } from "~/shared/ui/confirm-dialog";

type DeleteEventDialogProps = {
  event: CalendarEvent;
  onClose: () => void;
  onFinish: (message: string) => void;
};

const staleMessages: Record<string, string> = {
  CONFLICT: "Подію змінили в іншій вкладці. Список оновлено, перевірте її",
  NOT_FOUND: "Подію вже видалено",
};

export function DeleteEventDialog({
  event,
  onClose,
  onFinish,
}: DeleteEventDialogProps) {
  const utils = api.useUtils();
  const remove = api.event.delete.useMutation();
  const [isPending, startTransition] = useTransition();

  const handleConfirm = () => {
    startTransition(async () => {
      try {
        await remove.mutateAsync({ id: event.id, version: event.version });
      } catch (error) {
        const code = isTRPCError(error) ? error.data?.code : undefined;
        const stale = code ? staleMessages[code] : undefined;
        if (stale) void utils.event.list.invalidate();
        onFinish(
          stale ?? toFormFeedback(error).formError ?? "Не вдалося видалити",
        );
        return;
      }
      void utils.event.list.invalidate();
      onFinish("Подію видалено");
    });
  };

  return (
    <ConfirmDialog
      open
      title="Видалити подію?"
      description={`Подію «${event.title}» буде видалено. Цю дію не можна скасувати.`}
      confirmLabel="Видалити"
      loading={isPending}
      onConfirm={handleConfirm}
      onCancel={onClose}
    />
  );
}
