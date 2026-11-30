"use client";

import { defaultEventDate } from "~/features/events/lib/calendar";
import { toFormFeedback } from "~/features/events/lib/mutation-feedback";
import {
  EventFormDialog,
  type EventFormInput,
  type EventFormValues,
} from "~/features/events/ui/event-form-dialog";
import { type Dayjs } from "~/shared/lib/dayjs";
import { api } from "~/trpc/react";
import { Importance } from "../../../../generated/prisma/enums";

export type EditorState = { mode: "create"; day: Dayjs };

type EventEditorProps = {
  state: EditorState;
  onClose: () => void;
  onSaved: (message: string) => void;
};

const initialValuesFor = (state: EditorState): EventFormValues => ({
  title: "",
  description: "",
  date: defaultEventDate(state.day),
  importance: Importance.NORMAL,
});

export function EventEditor({ state, onClose, onSaved }: EventEditorProps) {
  const utils = api.useUtils();
  const create = api.event.create.useMutation();

  const handleSubmit = async (input: EventFormInput) => {
    try {
      await create.mutateAsync(input);
    } catch (error) {
      return toFormFeedback(error);
    }
    void utils.event.list.invalidate();
    onSaved("Подію створено");
  };

  return (
    <EventFormDialog
      open
      mode={state.mode}
      initialValues={initialValuesFor(state)}
      onClose={onClose}
      onSubmit={handleSubmit}
    />
  );
}
