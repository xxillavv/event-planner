"use client";

import { defaultEventDate } from "~/features/events/lib/calendar";
import {
  isTRPCError,
  toFormFeedback,
  type EventFormFeedback,
} from "~/features/events/lib/mutation-feedback";
import { type CalendarEvent } from "~/features/events/lib/types";
import {
  EventFormDialog,
  type EventFormInput,
  type EventFormValues,
} from "~/features/events/ui/event-form-dialog";
import { dayjs, type Dayjs } from "~/shared/lib/dayjs";
import { api } from "~/trpc/react";
import { Importance } from "../../../../generated/prisma/enums";

export type EditorState =
  { mode: "create"; day: Dayjs } | { mode: "edit"; event: CalendarEvent };

type EventEditorProps = {
  state: EditorState;
  onClose: () => void;
  onFinish: (message: string) => void;
  onReload: (event: CalendarEvent) => void;
};

export const editorKey = (state: EditorState) =>
  state.mode === "create"
    ? `create-${state.day.valueOf()}`
    : `edit-${state.event.id}-${state.event.version}`;

const initialValuesFor = (state: EditorState): EventFormValues =>
  state.mode === "create"
    ? {
        title: "",
        description: "",
        date: defaultEventDate(state.day),
        importance: Importance.NORMAL,
      }
    : {
        title: state.event.title,
        description: state.event.description,
        date: dayjs(state.event.date),
        importance: state.event.importance,
      };

export function EventEditor({
  state,
  onClose,
  onFinish,
  onReload,
}: EventEditorProps) {
  const utils = api.useUtils();
  const create = api.event.create.useMutation();
  const update = api.event.update.useMutation();
  const remove = api.event.delete.useMutation();

  const reloadLatest = async (id: string) => {
    try {
      onReload(await utils.client.event.byId.query({ id }));
    } catch (error) {
      const deleted = isTRPCError(error) && error.data?.code === "NOT_FOUND";
      onFinish(
        deleted
          ? "Подію вже видалено"
          : (toFormFeedback(error).formError ?? "Подію не знайдено"),
      );
    }
  };

  const handleStaleWrite = (
    error: unknown,
    event: CalendarEvent,
  ): EventFormFeedback | void => {
    if (!isTRPCError(error)) return toFormFeedback(error);
    const code = error.data?.code;

    if (code === "NOT_FOUND") {
      void utils.event.list.invalidate();
      onFinish("Подію вже видалено");
      return;
    }

    if (code === "CONFLICT") {
      void utils.event.list.invalidate();
      return {
        formError: error.message,
        action: {
          label: "Завантажити актуальну версію",
          onClick: () => void reloadLatest(event.id),
        },
      };
    }

    return toFormFeedback(error);
  };

  const handleSubmit = async (
    input: EventFormInput,
  ): Promise<EventFormFeedback | void> => {
    try {
      if (state.mode === "create") {
        await create.mutateAsync(input);
      } else {
        await update.mutateAsync({
          ...input,
          id: state.event.id,
          version: state.event.version,
        });
      }
    } catch (error) {
      return state.mode === "edit"
        ? handleStaleWrite(error, state.event)
        : toFormFeedback(error);
    }

    void utils.event.list.invalidate();
    onFinish(state.mode === "create" ? "Подію створено" : "Зміни збережено");
  };

  const handleDelete = async (
    event: CalendarEvent,
  ): Promise<EventFormFeedback | void> => {
    try {
      await remove.mutateAsync({ id: event.id, version: event.version });
    } catch (error) {
      return handleStaleWrite(error, event);
    }
    void utils.event.list.invalidate();
    onFinish("Подію видалено");
  };

  return (
    <EventFormDialog
      open
      mode={state.mode}
      initialValues={initialValuesFor(state)}
      onClose={onClose}
      onSubmit={handleSubmit}
      onDelete={
        state.mode === "edit" ? () => handleDelete(state.event) : undefined
      }
    />
  );
}
