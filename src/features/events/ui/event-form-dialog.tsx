"use client";

import DeleteOutlineIcon from "@mui/icons-material/DeleteOutlined";
import Alert from "@mui/material/Alert";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Dialog from "@mui/material/Dialog";
import DialogActions from "@mui/material/DialogActions";
import DialogContent from "@mui/material/DialogContent";
import DialogTitle from "@mui/material/DialogTitle";
import FormHelperText from "@mui/material/FormHelperText";
import FormLabel from "@mui/material/FormLabel";
import Stack from "@mui/material/Stack";
import TextField from "@mui/material/TextField";
import ToggleButton from "@mui/material/ToggleButton";
import ToggleButtonGroup from "@mui/material/ToggleButtonGroup";
import { useTheme } from "@mui/material/styles";
import useMediaQuery from "@mui/material/useMediaQuery";
import { DateTimePicker } from "@mui/x-date-pickers/DateTimePicker";
import { useState, useTransition } from "react";
import { type z } from "zod";

import {
  importanceLabel,
  importanceOptions,
} from "~/features/events/lib/importance";
import { type EventFormFeedback } from "~/features/events/lib/mutation-feedback";
import { eventInputSchema, type EventInput } from "~/lib/schemas/event";
import { firstFieldErrors, type FieldErrors } from "~/shared/lib/field-errors";
import { type Dayjs } from "~/shared/lib/dayjs";
import { importanceColor } from "~/shared/theme";
import { ConfirmDialog } from "~/shared/ui/confirm-dialog";
import { type Importance } from "../../../../generated/prisma/enums";

export type EventFormValues = {
  title: string;
  description: string;
  date: Dayjs | null;
  importance: Importance;
};

export type EventFormInput = z.output<typeof eventInputSchema>;

type EventFormDialogProps = {
  open: boolean;
  mode: "create" | "edit";
  initialValues: EventFormValues;
  onClose: () => void;
  onSubmit: (input: EventFormInput) => Promise<EventFormFeedback | void>;
  onDelete?: () => Promise<EventFormFeedback | void>;
};

export function EventFormDialog({
  open,
  mode,
  initialValues,
  onClose,
  onSubmit,
  onDelete,
}: EventFormDialogProps) {
  const theme = useTheme();
  const fullScreen = useMediaQuery(theme.breakpoints.down("sm"));
  const [values, setValues] = useState(initialValues);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors<EventInput>>({});
  const [feedback, setFeedback] = useState<EventFormFeedback | null>(null);
  const [isPending, startTransition] = useTransition();
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [isDeleting, startDeleting] = useTransition();
  const isBusy = isPending || isDeleting;

  const setField = <K extends keyof EventFormValues>(
    field: K,
    value: EventFormValues[K],
  ) => {
    setValues((prev) => ({ ...prev, [field]: value }));
    setFieldErrors((prev) => ({ ...prev, [field]: undefined }));
  };

  const handleClose = () => {
    if (!isBusy) onClose();
  };

  const applyFeedback = (result: EventFormFeedback | void) => {
    if (!result) return;
    if (result.fieldErrors) setFieldErrors(result.fieldErrors);
    if (result.formError) setFeedback(result);
  };

  const handleDelete = () => {
    if (!onDelete) return;
    setFeedback(null);
    startDeleting(async () => {
      const result = await onDelete();
      setConfirmOpen(false);
      applyFeedback(result);
    });
  };

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFeedback(null);

    const parsed = eventInputSchema.safeParse({
      ...values,
      date: values.date?.toDate(),
    });
    if (!parsed.success) {
      setFieldErrors(firstFieldErrors(parsed.error.flatten().fieldErrors));
      return;
    }

    startTransition(async () => {
      applyFeedback(await onSubmit(parsed.data));
    });
  };

  return (
    <Dialog
      open={open}
      onClose={handleClose}
      fullWidth
      maxWidth="sm"
      fullScreen={fullScreen}
    >
      <Box component="form" noValidate onSubmit={handleSubmit}>
        <DialogTitle>
          {mode === "create" ? "Нова подія" : "Редагувати подію"}
        </DialogTitle>
        <DialogContent>
          <Stack spacing={2.5} sx={{ pt: 1 }}>
            {feedback?.formError && (
              <Alert
                severity="error"
                action={
                  feedback.action && (
                    <Button
                      color="inherit"
                      size="small"
                      onClick={feedback.action.onClick}
                    >
                      {feedback.action.label}
                    </Button>
                  )
                }
              >
                {feedback.formError}
              </Alert>
            )}
            <TextField
              label="Назва"
              value={values.title}
              onChange={(event) => setField("title", event.target.value)}
              error={Boolean(fieldErrors.title)}
              helperText={fieldErrors.title}
              autoFocus
              fullWidth
            />
            <DateTimePicker
              label="Дата й час"
              value={values.date}
              onChange={(value) => setField("date", value)}
              ampm={false}
              slotProps={{
                textField: {
                  fullWidth: true,
                  error: Boolean(fieldErrors.date),
                  helperText: fieldErrors.date,
                },
              }}
            />
            <TextField
              label="Опис"
              value={values.description}
              onChange={(event) => setField("description", event.target.value)}
              error={Boolean(fieldErrors.description)}
              helperText={fieldErrors.description}
              multiline
              minRows={3}
              fullWidth
            />
            <Box>
              <FormLabel component="div" sx={{ mb: 1 }}>
                Важливість
              </FormLabel>
              <ToggleButtonGroup
                exclusive
                fullWidth
                size="small"
                value={values.importance}
                onChange={(_event, value: Importance | null) => {
                  if (value) setField("importance", value);
                }}
              >
                {importanceOptions.map((importance) => (
                  <ToggleButton
                    key={importance}
                    value={importance}
                    sx={{ gap: 1, textTransform: "none" }}
                  >
                    <Box
                      sx={{
                        width: 8,
                        height: 8,
                        borderRadius: "50%",
                        bgcolor: `${importanceColor[importance]}.main`,
                      }}
                    />
                    {importanceLabel[importance]}
                  </ToggleButton>
                ))}
              </ToggleButtonGroup>
              {fieldErrors.importance && (
                <FormHelperText error>{fieldErrors.importance}</FormHelperText>
              )}
            </Box>
          </Stack>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          {onDelete && (
            <Button
              color="error"
              startIcon={<DeleteOutlineIcon />}
              onClick={() => setConfirmOpen(true)}
              disabled={isBusy}
              sx={{ mr: "auto" }}
            >
              Видалити
            </Button>
          )}
          <Button onClick={handleClose} disabled={isBusy}>
            Скасувати
          </Button>
          <Button
            type="submit"
            variant="contained"
            loading={isPending}
            disabled={isDeleting}
          >
            {mode === "create" ? "Створити" : "Зберегти"}
          </Button>
        </DialogActions>
      </Box>
      {onDelete && (
        <ConfirmDialog
          open={confirmOpen}
          title="Видалити подію?"
          description={`Подію «${initialValues.title}» буде видалено. Цю дію не можна скасувати.`}
          confirmLabel="Видалити"
          loading={isDeleting}
          onConfirm={handleDelete}
          onCancel={() => setConfirmOpen(false)}
        />
      )}
    </Dialog>
  );
}
