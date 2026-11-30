import Divider from "@mui/material/Divider";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import { type Metadata } from "next";

import { authErrorMessage } from "~/features/auth/lib/auth-error-message";
import { GoogleButton } from "~/features/auth/ui/google-button";
import { LoginForm } from "~/features/auth/ui/login-form";
import { Link } from "~/shared/ui/link";

export const metadata: Metadata = { title: "Вхід · Event Planner" };

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string | string[] }>;
}) {
  const { error } = await searchParams;
  const errorCode = Array.isArray(error) ? error[0] : error;

  return (
    <Stack spacing={3}>
      <Typography variant="h5" component="h1">
        Вхід
      </Typography>
      <GoogleButton />
      <Divider>або</Divider>
      <LoginForm initialError={authErrorMessage(errorCode)} />
      <Typography variant="body2" sx={{ textAlign: "center" }}>
        Немає акаунта? <Link href="/register">Зареєструватися</Link>
      </Typography>
    </Stack>
  );
}
