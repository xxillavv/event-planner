"use client";

import Alert from "@mui/material/Alert";
import Button from "@mui/material/Button";
import Stack from "@mui/material/Stack";
import TextField from "@mui/material/TextField";
import { useQueryClient } from "@tanstack/react-query";
import { useState, useTransition } from "react";

import { signInSchema, type SignInInput } from "~/lib/schemas/auth";
import { login, type LoginResult } from "~/server/actions/auth";
import { firstFieldErrors, type FieldErrors } from "~/shared/lib/field-errors";

const formErrorMessages: Record<
  Exclude<LoginResult["error"], "VALIDATION">,
  string
> = {
  INVALID_CREDENTIALS: "Невірний email або пароль",
  UNKNOWN: "Не вдалося увійти. Спробуйте ще раз",
};

export function LoginForm({ initialError }: { initialError?: string | null }) {
  const [values, setValues] = useState<SignInInput>({
    email: "",
    password: "",
  });
  const [fieldErrors, setFieldErrors] = useState<FieldErrors<SignInInput>>({});
  const [formError, setFormError] = useState(initialError ?? null);
  const [isPending, startTransition] = useTransition();
  const queryClient = useQueryClient();

  const handleChange =
    (field: keyof SignInInput) =>
    (event: React.ChangeEvent<HTMLInputElement>) => {
      setValues((prev) => ({ ...prev, [field]: event.target.value }));
      setFieldErrors((prev) => ({ ...prev, [field]: undefined }));
    };

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFormError(null);

    const parsed = signInSchema.safeParse(values);
    if (!parsed.success) {
      setFieldErrors(firstFieldErrors(parsed.error.flatten().fieldErrors));
      return;
    }

    queryClient.clear();
    startTransition(async () => {
      const result = await login(parsed.data);
      if (result.error === "VALIDATION") {
        setFieldErrors(firstFieldErrors(result.fieldErrors));
      } else {
        setFormError(formErrorMessages[result.error]);
      }
    });
  };

  return (
    <Stack component="form" spacing={2} noValidate onSubmit={handleSubmit}>
      {formError && <Alert severity="error">{formError}</Alert>}
      <TextField
        label="Email"
        type="email"
        autoComplete="email"
        value={values.email}
        onChange={handleChange("email")}
        error={Boolean(fieldErrors.email)}
        helperText={fieldErrors.email}
        fullWidth
        autoFocus
      />
      <TextField
        label="Пароль"
        type="password"
        autoComplete="current-password"
        value={values.password}
        onChange={handleChange("password")}
        error={Boolean(fieldErrors.password)}
        helperText={fieldErrors.password}
        fullWidth
      />
      <Button
        type="submit"
        variant="contained"
        size="large"
        fullWidth
        loading={isPending}
      >
        Увійти
      </Button>
    </Stack>
  );
}
