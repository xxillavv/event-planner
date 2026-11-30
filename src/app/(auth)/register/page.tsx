import Divider from "@mui/material/Divider";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import { type Metadata } from "next";

import { GoogleButton } from "~/features/auth/ui/google-button";
import { RegisterForm } from "~/features/auth/ui/register-form";
import { Link } from "~/shared/ui/link";

export const metadata: Metadata = { title: "Реєстрація · Event Planner" };

export default function RegisterPage() {
  return (
    <Stack spacing={3}>
      <Typography variant="h5" component="h1">
        Реєстрація
      </Typography>
      <GoogleButton />
      <Divider>або</Divider>
      <RegisterForm />
      <Typography variant="body2" sx={{ textAlign: "center" }}>
        Вже є акаунт? <Link href="/login">Увійти</Link>
      </Typography>
    </Stack>
  );
}
