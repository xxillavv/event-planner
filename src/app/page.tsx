import Container from "@mui/material/Container";
import Typography from "@mui/material/Typography";

import { AppHeader } from "~/shared/ui/app-header";

export default function Home() {
  return (
    <>
      <AppHeader />
      <Container component="main" maxWidth="lg" sx={{ py: 4 }}>
        <Typography variant="h4" component="h1">
          Мої події
        </Typography>
      </Container>
    </>
  );
}
