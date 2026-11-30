"use client";

import GoogleIcon from "@mui/icons-material/Google";
import Button from "@mui/material/Button";
import { useFormStatus } from "react-dom";

import { loginWithGoogle } from "~/server/actions/auth";

function SubmitButton() {
  const { pending } = useFormStatus();

  return (
    <Button
      type="submit"
      variant="outlined"
      size="large"
      fullWidth
      startIcon={<GoogleIcon />}
      loading={pending}
    >
      Увійти через Google
    </Button>
  );
}

export function GoogleButton() {
  return (
    <form action={loginWithGoogle}>
      <SubmitButton />
    </form>
  );
}
