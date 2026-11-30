import Container from "@mui/material/Container";

import { UserMenu } from "~/features/auth/ui/user-menu";
import { auth } from "~/server/auth";
import { AppHeader } from "~/shared/ui/app-header";
import { ColorModeToggle } from "~/shared/ui/color-mode-toggle";

export default async function AppLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const session = await auth();
  const user = session?.user;

  return (
    <>
      <AppHeader>
        <ColorModeToggle />
        {user && (
          <UserMenu name={user.name} email={user.email} image={user.image} />
        )}
      </AppHeader>
      <Container component="main" maxWidth="lg" sx={{ py: 4 }}>
        {children}
      </Container>
    </>
  );
}
