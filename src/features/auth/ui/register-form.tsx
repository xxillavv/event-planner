"use client";

import Alert from "@mui/material/Alert";
import Button from "@mui/material/Button";
import Stack from "@mui/material/Stack";
import TextField from "@mui/material/TextField";
import { useQueryClient } from "@tanstack/react-query";
import { useState, useTransition } from "react";

import { signUpSchema, type SignUpInput } from "~/lib/schemas/auth";
import { register } from "~/server/actions/auth";
import { firstFieldErrors, type FieldErrors } from "~/shared/lib/field-errors";

export function RegisterForm() {
  const [values, setValues] = useState<SignUpInput>({
    name: "",
    email: "",
    password: "",
  });
  const [fieldErrors, setFieldErrors] = useState<FieldErrors<SignUpInput>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const queryClient = useQueryClient();

  const handleChange =
    (field: keyof SignUpInput) =>
    (event: React.ChangeEvent<HTMLInputElement>) => {
      setValues((prev) => ({ ...prev, [field]: event.target.value }));
      setFieldErrors((prev) => ({ ...prev, [field]: undefined }));
    };

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFormError(null);

    const parsed = signUpSchema.safeParse(values);
    if (!parsed.success) {
      setFieldErrors(firstFieldErrors(parsed.error.flatten().fieldErrors));
      return;
    }

    queryClient.clear();
    startTransition(async () => {
      const result = await register(parsed.data);
      if (result.error === "VALIDATION") {
        setFieldErrors(firstFieldErrors(result.fieldErrors));
      } else if (result.error === "EMAIL_TAKEN") {
        setFieldErrors({ email: "Цей email уже зареєстрований" });
      } else {
        setFormError("Не вдалося зареєструватися. Спробуйте ще раз");
      }
    });
  };

  return (
    <Stack component="form" spacing={2} noValidate onSubmit={handleSubmit}>
      {formError && <Alert severity="error">{formError}</Alert>}
      <TextField
        label="Ім'я"
        autoComplete="name"
        value={values.name}
        onChange={handleChange("name")}
        error={Boolean(fieldErrors.name)}
        helperText={fieldErrors.name}
        fullWidth
        autoFocus
      />
      <TextField
        label="Email"
        type="email"
        autoComplete="email"
        value={values.email}
        onChange={handleChange("email")}
        error={Boolean(fieldErrors.email)}
        helperText={fieldErrors.email}
        fullWidth
      />
      <TextField
        label="Пароль"
        type="password"
        autoComplete="new-password"
        value={values.password}
        onChange={handleChange("password")}
        error={Boolean(fieldErrors.password)}
        helperText={fieldErrors.password ?? "Щонайменше 8 символів"}
        fullWidth
      />
      <Button
        type="submit"
        variant="contained"
        size="large"
        fullWidth
        loading={isPending}
      >
        Зареєструватися
      </Button>
    </Stack>
  );
}
